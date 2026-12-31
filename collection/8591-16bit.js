window.pixelBatch("8591-16bit",[
function(){
const body_horse_frog_hoof_16bit = (() => {
  // V字のクッションが刻まれた馬蹄裏　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const WALL = ["#1a1620", "#2c2734", "#433d4e", "#645e74", "#948ea6"];
  const SOLE = ["#8a7a70", "#a8968a", "#c4b2a2", "#ded0bc"];
  const FROG = ["#5c3440", "#8a505c", "#b47078", "#d89498", "#f4bcb8"];
  function art(t) {
    const k = t % 24;
    const up = k < 14 ? Math.round(3 * Math.sin(k / 14 * Math.PI)) : 0;
    const hit = k >= 14 && k < 22;
    const squash = k === 14 || k === 15 ? 0.03 : 0;
    const y0 = 1 - up;
    const outer = [[27, 8], [41, 8], [50, 13], [55, 21], [57, 32], [55, 43], [50, 52], [43, 58], [37, 55], [34, 51], [31, 55], [25, 58], [18, 52], [13, 43], [11, 32], [13, 21], [18, 13]];
    const inset = (s) => outer.map(([x, y]) => [34 + (x - 34) * (s + squash), 33 + (y - 33) * s + y0]);
    part(() => {
      poly(inset(1), slope(14, 8 + y0, 56, 58 + y0, WALL));
      for (const a of [3.3, 4.1, 4.9]) arc(34, 33 + y0, 21, 23, a, a + 0.4, "#b8b2c8");
      for (const a of [0.0, 2.6]) arc(34, 33 + y0, 21, 23, a, a + 0.5, "#14101a");
    });
    part(() => poly(inset(0.76), "#f6e8c4"), "#14101a");
    part(() => {
      const base = ball(29, 26 + y0, 25, 28, SOLE);
      poly(inset(0.64), (x, y) => (x * 7 + (y - y0) * 11) % 29 === 0 ? "#8a7a70" : base(x, y));
    }, "#b8a078");
    path([[19, 48 + y0], [25, 39 + y0], [30, 28 + y0]], "#f6e8c4", 2);
    path([[49, 48 + y0], [43, 39 + y0], [38, 28 + y0]], "#e0cca4", 2);
    part(() => {
      poly([[34, 21 + y0], [37, 28 + y0], [42, 40 + y0], [48, 50 + y0], [44, 57 + y0], [38, 55 + y0], [34, 50 + y0], [30, 55 + y0], [24, 57 + y0], [20, 50 + y0], [26, 40 + y0], [31, 28 + y0]],
        (x, y) => pick(FROG, x < 34 ? 0.7 - (y - y0 - 20) / 120 : 0.42 - (y - y0 - 20) / 130));
    }, "#2a1018");
    path([[32, 26 + y0], [28, 40 + y0], [23, 50 + y0], [24, 54 + y0]], FROG[4], 2);
    path([[36, 27 + y0], [40, 40 + y0], [45, 50 + y0]], FROG[3], 1);
    path([[34, 35 + y0], [34, 43 + y0], [32, 47 + y0], [29, 51 + y0]], "#2a1018", 2);
    path([[34, 43 + y0], [36, 47 + y0], [39, 51 + y0]], "#2a1018", 2);
    line(33, 36 + y0, 33, 46 + y0, "#14080e");
    rim();
    if (hit) {
      const d = k - 14, c = d < 4 ? "#ffc21c" : "#f08c2c";
      for (const s of [-1, 1]) {
        if (d < 6) {
          const r = d * 0.4;
          const x = (v) => 34 + s * v - (s > 0 ? 1 : 0);
          line(x(24 + r), 19, x(26 + r), 17, c, 2);
          line(x(25 + r), 31, x(27 + r), 31, c, 2);
          line(x(23 + r), 47, x(25 + r), 49, c, 2);
        }
        part(() => oval(34 + s * (18 + d), 59 - d * 0.3, 2.6 - d * 0.25, 1.8 - d * 0.15, "#d8c8b0"), "#7a6a5c");
      }
    }
    twinkle(t, 4, 18, 14);
    twinkle(t, 28, 50, 19);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return body_horse_frog_hoof_16bit;
},
function(){
const play_sand_bottle_funnel_16bit = (() => {
  // 色砂を層にして詰める縁日の砂瓶遊び　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const SAND = [["#a8182c", "#e8343c", "#ff7a68"], ["#d08c10", "#ffc828", "#fff07a"], ["#1844a8", "#2a7ce8", "#72c0ff"]];
  function star(cx, cy, R, r) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R;
      p.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]);
    }
    return p;
  }
  function art(t) {
    const phase = t * 15 / 48;
    const colour = (n) => SAND[((n % 3) + 3) % 3];
    const stream = colour(Math.floor(-phase / 5));
    part(() => poly(star(34, 41, 23, 13.5), "#cfeaf6"));
    part(() => {
      rect(29, 22, 11, 9, "#cfeaf6");
      rect(27, 21, 15, 3, (x, y) => y === 21 ? "#f4fdff" : "#9cc8e0");
    });
    const surf = (x) => 36 + wave(x * 2 + t, 24) * 0.6 - Math.max(0, 5 - Math.abs(x - 34) * 0.8);
    poly(star(34, 41, 20.5, 11.5), (x, y) => {
      const s = surf(x);
      if (y < s) return null;
      const d = y - s + Math.sin(x * 0.32) * 2.2 - Math.sin(34 * 0.32) * 2.2;
      const v = d - phase, c = colour(Math.floor(v / 5)), m = ((v % 5) + 5) % 5;
      if ((x * 13 + y * 7) % 17 === 0) return c[2];
      return x > 44 || m > 4 ? c[0] : m < 1 || (x < 24 && y < 44) ? c[2] : c[1];
    });
    path([[31, 24], [31, 29], [28, 34]], W, 1);
    path([[14, 35], [22, 36], [25, 39]], W, 1);
    line(22, 55, 25, 48, W);
    line(45, 45, 49, 51, "#f4fdff");
    part(() => {
      for (let y = 16; y < surf(34); y++) {
        const x = 33 + Math.round(wave(y * 3 - t * 6, 24) * 0.7);
        px(x, y, (y - t * 2 + 96) % 5 < 2 ? stream[2] : stream[1]);
        px(x + 1, y, stream[1]);
      }
    }, stream[0]);
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 3) % 12, s = i % 2 ? 1 : -1;
      px(34 + s * (2 + k * 0.5), surf(34) - 2 + (k - 5) * (k - 5) * 0.1, stream[2]);
    }
    part(() => {
      poly([[20, 7], [48, 7], [37, 17], [37, 21], [31, 21], [31, 17]], tube(20, 48, ["#8a2c50", "#c84870", "#f4709c", "#ffb0c8"]));
    });
    part(() => {
      oval(34, 7, 14, 2.8, "#ffc4d8");
      oval(34, 7, 11.5, 1.8, stream[1]);
      px(30, 7, stream[2]); px(37, 6, stream[2]); px(34, 8, stream[0]);
    });
    part(() => { rect(28, 26, 13, 2, "#e8b84a"); line(40, 28, 45, 31 + Math.round(wave(t, 24)), "#e8b84a"); rect(43, 31 + Math.round(wave(t, 24)), 5, 5, "#fff0b0"); });
    rim();
    twinkle(t, 6, 55, 23);
    twinkle(t, 24, 12, 24);
    twinkle(t, 36, 51, 56);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return play_sand_bottle_funnel_16bit;
},
function(){
const appl_electric_oil_press_16bit = (() => {
  // 種子から油を搾る卓上の電動搾油機　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const BODY = ["#1c4a4c", "#2a6e68", "#3c968a", "#66c2ac", "#a8ecd4"];
  const INOX = ["#4c4e6a", "#7c84a4", "#b0bad2", "#e0e8f8", "#ffffff"];
  const OIL = ["#a86800", "#e0a010", "#ffd030", "#fff08a"];
  function art(t) {
    const shake = t % 4 < 2 ? 0 : 1;
    part(() => {
      poly([[9, 33], [12, 30], [37, 30], [40, 33], [41, 57], [8, 57]], tube(7, 42, BODY));
      rect(11, 31, 26, 2, BODY[4]);
      rect(8, 54, 34, 4, BODY[0]);
      for (let y = 46; y < 53; y += 2) line(28, y, 36, y, BODY[0]);
    });
    part(() => { for (const x of [10, 35]) rect(x, 58, 5, 3, "#3a3148"); });
    part(() => {
      rect(12, 37, 13, 7, "#1a2438");
      for (let i = 0; i < 4; i++) rect(14 + i * 3, 39 + (i + Math.floor(t / 4)) % 3, 2, 4 - (i + Math.floor(t / 4)) % 3, "#62f0c0");
    });
    part(() => {
      oval(17, 50, 4, 4, ball(16, 49, 5, 5, INOX));
      const a = -1.2 + wave(t, 48) * 0.5;
      line(17, 50, 17 + Math.cos(a) * 3, 50 + Math.sin(a) * 3, K);
    });
    part(() => oval(25, 50, 1.6, 1.6, t % 16 < 8 ? "#ff5a48" : "#8a1c28"));
    part(() => {
      rect(20, 24, 8, 6, tube(20, 28, INOX));
      poly([[10, 12], [38, 12], [29, 25], [19, 25]], tube(10, 39, INOX));
    });
    part(() => {
      oval(24, 12, 14, 3, INOX[3]);
      oval(24, 12, 11.5, 2, INOX[1]);
    });
    for (let i = 0; i < 10; i++) {
      const x = 15 + (i * 7) % 19, y = 11 + (i * 3) % 3 - (i % 4 === 0 ? 1 : 0);
      rect(x, y, 2, 2, i % 3 ? "#8a5a20" : "#3c2818"); px(x, y, "#d8a860");
    }
    for (let i = 0; i < 3; i++) {
      const k = (t + i * 8) % 24;
      if (k >= 9) continue;
      const x = [17, 27, 22][i], y = 5 + k * 0.8;
      part(() => { rect(x, y, 2, 3, "#6a4018"); px(x, y, "#e8c070"); });
    }
    const bx = 40 + shake;
    part(() => {
      rect(bx, 35, 17, 11, roll(35, 46, INOX));
      for (let x = bx + 3; x < bx + 14; x += 3) line(x, 37, x - 1, 43, "#4c4e6a");
      for (let x = bx + 4; x < bx + 15; x += 3) line(x, 37, x - 1, 43, "#e0e8f8");
    });
    part(() => {
      rect(bx + 15, 34, 4, 13, tube(bx + 15, bx + 19, INOX));
      rect(bx + 9, 46, 5, 3, INOX[2]);
      rect(bx + 10, 48, 3, 2, INOX[1]);
    });
    part(() => {
      rect(47, 54, 13, 7, "#d8f0fa"); rect(45, 55, 17, 6, "#d8f0fa");
      rect(49, 52, 9, 3, "#bcdcec");
      const lvl = 58 - Math.round(wave(t, 48) * 1);
      rect(46, lvl, 15, 61 - lvl, (x, y) => y === lvl ? OIL[3] : x > 57 ? OIL[0] : x < 49 ? OIL[2] : OIL[1]);
      line(47, 56, 47, 59, W);
      px(59, 56, W);
    }, "#2c4a68");
    const k = t % 16;
    if (k < 7) part(() => oval(bx + 11, 50 + k * 0.2, 1, 0.6 + k * 0.25, OIL[2]), "#7a4a00");
    else if (k < 11) {
      const y = 52 + (k - 7) * 2;
      part(() => { oval(bx + 11, y, 1.2, 2, OIL[2]); px(bx + 11, y - 1, OIL[3]); }, "#7a4a00");
    }
    rim();
    twinkle(t, 4, 12, 17);
    twinkle(t, 26, 56, 29);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return appl_electric_oil_press_16bit;
},
function(){
const stat_book_corner_protectors_16bit = (() => {
  // 手帳の角を飾る金色の金属コーナー金具　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const COVER = ["#101c5c", "#1b2f86", "#2948ac", "#3f68cc", "#6c94ea"];
  const BRASS = ["#7a4a10", "#b47c1c", "#e4ae30", "#ffd85c", "#fff6b4"];
  function corner(cx, cy, sx, sy, t) {
    part(() => {
      poly([[cx - sx, cy - sy], [cx + sx * 15, cy - sy], [cx + sx * 15, cy + sy * 2], [cx + sx * 2, cy + sy * 15], [cx - sx, cy + sy * 15]], (x, y) => {
        const k = (x + y - t * 3 + 288) % 144;
        if (k < 3) return BRASS[4];
        const u = (x - cx) * sx + (y - cy) * sy;
        return u > 11 ? BRASS[1] : sy < 0 ? BRASS[2] : BRASS[3];
      });
      line(cx + sx * 12, cy + sy * 1, cx + sx * 1, cy + sy * 12, BRASS[0]);
      line(cx + sx * 1, cy + sy * 1, cx + sx * 12, cy + sy * 1, BRASS[4]);
      line(cx + sx * 1, cy + sy * 1, cx + sx * 1, cy + sy * 12, BRASS[4]);
      arc(cx + sx * 5, cy + sy * 5, 2.4, 2.4, 0, Math.PI * 2, BRASS[0]);
      px(cx + sx * 5, cy + sy * 5, BRASS[4]);
      px(cx + sx * 9, cy + sy * 3, BRASS[0]); px(cx + sx * 3, cy + sy * 9, BRASS[0]);
    }, "#4a2a08");
  }
  function art(t) {
    const out = t < 18 ? 0 : t < 36 ? ease(t, 18, 26) : 1 - Math.pow(ease(t, 36, 43), 2);
    const d = Math.round(out * 4);
    part(() => {
      rect(17, 14, 39, 48, "#f4ead0");
      for (let y = 16; y < 62; y += 2) line(52, y, 55, y, "#cbb890");
      for (let x = 18; x < 56; x += 2) line(x, 58, x, 61, "#cbb890");
    });
    part(() => {
      rect(14, 11, 38, 47, slope(14, 11, 52, 58, COVER));
      for (let i = 0; i < 90; i++) px(16 + (i * 29) % 34, 13 + (i * 17) % 43, i % 2 ? "#4a70cc" : "#182a78");
    });
    part(() => {
      rect(10, 11, 7, 47, tube(10, 17, COVER));
      for (const y of [19, 34, 50]) { rect(10, y, 7, 2, BRASS[2]); line(10, y, 16, y, BRASS[3]); }
    });
    line(19, 13, 19, 56, "#0e164a");
    line(20, 13, 20, 56, COVER[4]);
    part(() => {
      rect(26, 28, 17, 11, "#f4ead0");
      rect(28, 30, 13, 7, "#fffaea");
      line(29, 32, 39, 32, "#8a9ac0"); line(31, 35, 37, 35, "#8a9ac0");
    }, BRASS[1]);
    part(() => {
      poly([[41, 56], [45, 56], [45, 61], [43, 59], [41, 61]], "#e0404c");
    });
    corner(14 - d, 11 - d, 1, 1, t);
    corner(51 + d, 11 - d, -1, 1, t);
    corner(14 - d, 57 + d, 1, -1, t);
    corner(51 + d, 57 + d, -1, -1, t);
    rim();
    if (t >= 43) {
      const r = [4, 5, 4, 3, 2][t - 43];
      spark(16, 13, r); spark(49, 13, r); spark(16, 55, r); spark(49, 55, r);
    }
    twinkle(t, 6, 55, 34);
    twinkle(t, 26, 33, 9);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return stat_book_corner_protectors_16bit;
},
function(){
const furn_japanese_tea_cabinet_16bit = (() => {
  // 透かし彫りの引き戸が付く和風の茶箪笥　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const KEYAKI = ["#3c140e", "#641f12", "#8c3418", "#b25022", "#d87838"];
  function art(t) {
    const slide = Math.round(9 * (t < 24 ? ease(t, 6, 18) : 1 - ease(t, 30, 42)));
    const grain = (base) => (x, y) => {
      const v = (y * 5 + Math.round(Math.sin(x * 0.23 + y * 0.4) * 3) + x) % 17;
      return v === 0 ? KEYAKI[1] : base(x, y);
    };
    part(() => {
      rect(10, 57, 5, 5, KEYAKI[1]); rect(53, 57, 5, 5, KEYAKI[1]);
      rect(15, 57, 38, 2, KEYAKI[1]);
    });
    part(() => rect(9, 13, 50, 44, grain(slope(9, 13, 59, 57, KEYAKI.slice(1)))));
    part(() => {
      rect(6, 9, 56, 5, (x, y) => y === 9 ? KEYAKI[4] : y === 13 ? KEYAKI[0] : KEYAKI[3]);
      line(10, 11, 30, 11, "#eea058");
    });
    part(() => rect(12, 17, 20, 18, "#2a1018"));
    part(() => {
      oval(22, 26, 8, 8, "#f8e8c0");
      for (const x of [18, 22, 26]) line(x, 19, x, 33, KEYAKI[2]);
      line(15, 23, 29, 23, KEYAKI[2]); line(15, 29, 29, 29, KEYAKI[2]);
      arc(22, 26, 8, 8, 0, Math.PI * 2, KEYAKI[3], 2);
    });
    part(() => {
      rect(35, 17, 21, 18, (x, y) => y < 20 ? "#241018" : "#4a2428");
      rect(35, 32, 21, 3, "#8c5430");
    });
    part(() => {
      poly([[38, 24], [50, 24], [48, 30], [46, 32], [42, 32], [40, 30]], tube(38, 51, ["#24483c", "#3c7058", "#62a078", "#a8d8ac"]));
      line(39, 25, 49, 25, "#f4ead0");
      oval(44, 24, 6, 1.4, "#c8e8b0");
      oval(44, 24, 4, 0.6, "#6c9830");
    });
    const dx = 35 - slide;
    part(() => {
      rect(dx, 17, 21, 18, "#f0dcac");
      for (let x = dx + 4; x < dx + 20; x += 4) line(x, 17, x, 34, KEYAKI[3]);
      for (const y of [23, 29]) line(dx, y, dx + 20, y, KEYAKI[3]);
      rect(dx, 17, 21, 2, KEYAKI[3]); rect(dx, 33, 21, 2, KEYAKI[2]);
      rect(dx, 17, 2, 18, KEYAKI[3]); rect(dx + 19, 17, 2, 18, KEYAKI[2]);
      rect(dx + 17, 24, 2, 4, "#2a1018");
    });
    part(() => rect(11, 37, 46, 2, (x, y) => y === 37 ? KEYAKI[4] : KEYAKI[2]));
    for (const [x, w] of [[12, 14], [27, 14]]) {
      part(() => {
        rect(x, 41, w, 14, grain(slope(x, 41, x + w, 55, KEYAKI.slice(1))));
        rect(x + 2, 43, w - 4, 10, KEYAKI[1]);
        for (let i = x + 3; i < x + w - 2; i += 2) line(i, 44, i, 51, KEYAKI[3]);
        rect(x === 12 ? x + w - 4 : x + 2, 47, 2, 3, "#f0c048");
      });
    }
    for (const y of [41, 49]) {
      part(() => {
        rect(43, y, 13, 6, grain(slope(43, y, 56, y + 6, KEYAKI.slice(2))));
        line(47, y + 3, 51, y + 3, "#2a1018");
        px(46, y + 2, "#f0c048"); px(52, y + 2, "#f0c048"); line(47, y + 2, 51, y + 2, "#f0c048");
      });
    }
    for (const [x, y] of [[10, 14], [55, 14], [10, 54], [55, 54]]) rect(x, y, 3, 2, "#e8b040");
    rim();
    twinkle(t, 16, 49, 21);
    twinkle(t, 34, 14, 11);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return furn_japanese_tea_cabinet_16bit;
},
function(){
const dev_studio_monitor_speaker_16bit = (() => {
  // 黄色い振動板が映える音楽制作モニター箱　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const BOX = ["#141220", "#221f32", "#343048", "#4c4866", "#706c8c"];
  const YEL = ["#8a5200", "#c88400", "#f8b400", "#ffd830", "#fff48a"];
  function art(t) {
    const k = t % 12;
    const pop = k < 2 ? 2 : k < 4 ? 1 : k === 6 ? -1 : 0;
    part(() => poly([[46, 9], [52, 13], [52, 56], [46, 60]], slope(46, 9, 58, 60, BOX.slice(0, 3))));
    part(() => {
      rect(15, 9, 32, 52, slope(15, 9, 47, 61, BOX.slice(1, 4)));
      line(16, 10, 45, 10, BOX[4]); line(16, 11, 16, 58, BOX[4]);
    });
    part(() => {
      oval(31, 19, 7.5, 7.5, ball(31, 19, 9, 9, ["#2a2740", "#45415e", "#6a6688", "#9a96b8"]));
      oval(31, 19, 5, 5, "#17141f");
      oval(31, 19, 3 + (pop > 0 ? 0.5 : 0), 3 + (pop > 0 ? 0.5 : 0), ball(30, 18, 4, 4, ["#4c4866", "#8a86a8", "#cfd0e8", "#ffffff"]));
    });
    part(() => {
      oval(31, 41, 13.5, 13.5, ball(31, 41, 15, 15, ["#2a2740", "#45415e", "#6a6688", "#9a96b8"]));
      oval(31, 41, 11.5, 11.5, "#17141f");
    });
    const r = 9.5 + pop * 0.7;
    part(() => {
      oval(31, 41, r, r, ball(33, 43, r * 1.4, r * 1.4, YEL));
      arc(31, 41, r - 2, r - 2, 0, Math.PI * 2, "#c88400");
      oval(31, 41 - (pop > 0 ? 1 : 0), 4 + pop * 0.5, 4 + pop * 0.5, ball(30, 40, 5, 5, YEL));
      rect(28, 38 - (pop > 0 ? 1 : 0), 2, 2, "#fffbd0");
      arc(31, 41, r - 1, r - 1, 3.5, 4.4, "#fff48a");
    }, "#4a2c00");
    for (const [x, y] of [[19, 30], [43, 30], [19, 53], [43, 53]]) { rect(x - 1, y - 1, 2, 2, "#8a86a8"); px(x, y, "#141220"); }
    part(() => rect(25, 57, 12, 2, "#8a86a8"));
    part(() => oval(42, 57, 1.3, 1.3, t % 24 < 18 ? "#62f0a0" : "#1c6a48"));
    rim();
    for (let i = 0; i < 2; i++) {
      const q = ((t + i * 6) % 12) / 12;
      const d = 8 + q * 16, c = q < 0.6 ? "#ffd830" : "#f08c1c";
      const x = Math.round(q * 4);
      arc(17 - x, 41, 4, d * 0.7, 2.35, 3.93, c, q < 0.7 ? 2 : 1);
      arc(51 + x, 41, 4, d * 0.7, -0.79, 0.79, c, q < 0.7 ? 2 : 1);
    }
    twinkle(t, 14, 54, 15);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return dev_studio_monitor_speaker_16bit;
},
function(){
const street_railway_token_hoop_16bit = (() => {
  // 駅ホームに立つ列車のタブレット受け支柱　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const GREEN = ["#103828", "#1c5c3c", "#2c8450", "#56b470"];
  const BRS = ["#7a4a10", "#b47c1c", "#e4ae30", "#ffd85c", "#fff6b4"];
  const HIDE = ["#3c1c10", "#6a321a", "#944c24", "#bc7038", "#e09c58"];
  function art(t) {
    const a = wave(t, 48) * 0.3;
    part(() => {
      rect(7, 57, 54, 5, (x, y) => y === 57 ? "#e4ded2" : (x % 11 === 0 ? "#6c6878" : y > 59 ? "#8c8894" : "#b4aeb4"));
      line(8, 59, 59, 59, "#ffd830");
    });
    part(() => {
      rect(14, 52, 13, 5, tube(14, 27, GREEN));
      rect(16, 49, 9, 3, tube(16, 25, GREEN));
    });
    part(() => {
      rect(17, 12, 7, 38, tube(17, 24, GREEN));
      for (const y of [22, 38]) rect(16, y, 9, 3, tube(16, 25, GREEN));
    });
    part(() => {
      oval(20, 9, 3.5, 3.5, ball(19, 8, 5, 5, BRS));
      rect(16, 12, 9, 3, GREEN[2]);
    });
    part(() => {
      rect(24, 14, 26, 3, (x, y) => y === 14 ? GREEN[3] : GREEN[1]);
      line(24, 28, 38, 17, GREEN[2], 2);
      oval(49, 16, 2.5, 2.5, GREEN[2]);
      px(48, 15, GREEN[3]);
    });
    part(() => { rect(8, 25, 9, 12, "#f4ecd4"); rect(9, 27, 7, 2, K); line(10, 31, 14, 31, "#7a7488"); line(10, 34, 14, 34, "#7a7488"); });
    const hx = 43, hy = 17;
    const at = (d, o = 0) => [hx + Math.sin(a) * d + Math.cos(a) * o, hy + Math.cos(a) * d - Math.sin(a) * o];
    part(() => {
      const p = at(8);
      line(hx, hy, p[0], p[1], HIDE[2], 2);
    });
    const c = at(19);
    part(() => {
      for (let y = -14; y <= 14; y++) {
        for (let x = -14; x <= 14; x++) {
          const d = Math.hypot(x, y);
          if (d < 8.6 || d > 12.4) continue;
          const l = (-x * 0.55 - y * 0.8) / d;
          const edge = d < 9.8 ? -0.35 : d > 11.3 ? -0.15 : 0.25;
          px(c[0] + x, c[1] + y, pick(BRS, 0.5 + l * 0.32 * (d > 10.5 ? 1 : -1) + edge));
        }
      }
      const g = t / 48 * Math.PI * 2 * 2;
      px(c[0] + Math.cos(g) * 11, c[1] + Math.sin(g) * 11, W);
      px(c[0] + Math.cos(g + 0.15) * 11, c[1] + Math.sin(g + 0.15) * 11, W);
    }, "#3c2004");
    part(() => {
      poly([at(27, -6), at(27, 6), at(38, 8), at(40, 4), at(40, -4), at(38, -8)], slope(hx - 8, 42, hx + 10, 58, HIDE));
    });
    part(() => {
      poly([at(27, -6), at(27, 6), at(32, 6), at(34, 0), at(32, -6)], slope(hx - 8, 42, hx + 8, 52, HIDE.slice(1)));
      const b = at(32);
      rect(b[0] - 1, b[1] - 1, 3, 3, BRS[3]);
      px(b[0], b[1], BRS[0]);
    });
    part(() => {
      const p = at(8);
      oval(p[0], p[1], 2, 2, BRS[2]);
      px(p[0] - 1, p[1] - 1, BRS[4]);
    });
    rim();
    for (let i = 0; i < 2; i++) {
      const q = (t + i * 24) % 48;
      const x = 27 + i * 3 + q * 0.6, y = 40 - i * 34 + q * 0.12;
      part(() => { rect(x, y, 4, 1, "#cfe4ff"); px(x + 4, y - 1, "#cfe4ff"); }, "#4a6a9c");
    }
    twinkle(t, 8, 35, 28);
    twinkle(t, 32, 52, 27);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_railway_token_hoop_16bit;
},
function(){
const sci_euler_disk_spin_16bit = (() => {
  // 回転しながら金属音を響かせるオイラー円盤　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const CHROME = ["#4a4c6c", "#787ea2", "#aab4d0", "#dce6f8", "#ffffff"];
  const HOLO = ["#ff6c8c", "#ffa84c", "#ffe85c", "#6ce88c", "#54d4f4", "#6c8cf8", "#b478f0"];
  function art(t) {
    part(() => {
      oval(34, 50, 28, 10.5, slope(10, 42, 56, 62, ["#4c6c9c", "#6c94c0", "#94c0e0", "#d4f0fc"]));
    });
    part(() => {
      oval(34, 48, 24, 7.5, (x, y) => {
        const d = Math.hypot((x - 34) / 24, (y - 48) / 7.5);
        return d > 0.82 ? "#e8fbff" : y < 46 ? "#3c5484" : y < 50 ? "#5878a8" : "#80a4cc";
      });
    });
    const phi = t / 16 * Math.PI * 2;
    const R = 20, tilt = 0.34;
    const ax = R, ay = -R * tilt * Math.cos(phi) * 0.8;
    const bx = 0, by = R * (0.6 - tilt * Math.sin(phi) * 0.8);
    const cx = 34, cy = 33;
    const ring = [];
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2;
      ring.push([cx + ax * Math.cos(a) + bx * Math.sin(a), cy + ay * Math.cos(a) + by * Math.sin(a)]);
    }
    oval(34 + Math.cos(phi) * 4, 49 + Math.sin(phi) * 2, 14, 3.5, "#2c3c68");
    part(() => {
      for (let k = 5; k >= 1; k--) {
        poly(ring.map(([x, y]) => [x, y + k]), tube(14, 55, k > 3 ? CHROME.slice(0, 3) : CHROME.slice(0, 4)));
      }
    });
    part(() => {
      poly(ring, (x, y) => {
        const det = ax * by - bx * ay;
        const u = ((x - cx) * by - bx * (y - cy)) / det, v = (ax * (y - cy) - (x - cx) * ay) / det;
        const d = Math.hypot(u, v), a = Math.atan2(v, u) / (Math.PI * 2) + 0.5;
        if (d > 0.86) return pick(CHROME, 0.75 - u * 0.25 - v * 0.3);
        if (d > 0.78) return CHROME[1];
        if (d < 0.2) return d < 0.1 ? W : CHROME[2];
        const s = a + t / 48 + d * 0.3;
        const sector = Math.floor(s * 14);
        if (sector % 2 === 0) return HOLO[(sector / 2) % 7];
        return pick(CHROME, 0.7 - u * 0.3 - v * 0.3);
      });
    });
    const g = phi + 0.8;
    const gx = cx + (ax * Math.cos(g) + bx * Math.sin(g)) * 0.92, gy = cy + (ay * Math.cos(g) + by * Math.sin(g)) * 0.92;
    rim();
    spark(gx, gy, 2, "#c8f4ff");
    const q = (t % 12) / 12;
    for (let i = 0; i < 2; i++) {
      const r = 3 + q * 4 + i * 3;
      const c = i ? "#8c9cf8" : "#54d4f4";
      arc(14, 24, r, r, 2.6, 4.3, c);
      arc(54, 24, r, r, -1.16, 0.54, c);
    }
    twinkle(t, 6, 34, 10, "#ffe85c");
    twinkle(t, 30, 52, 57, "#c8f4ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return sci_euler_disk_spin_16bit;
},
function(){
const terr_glacial_esker_ridge_16bit = (() => {
  // 氷河下の川が残した蛇行する砂利の細尾根　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const MEADOW = ["#2c6c34", "#469440", "#66b448", "#94d458"];
  const GRAVEL = ["#4c4048", "#6e6064", "#968678", "#c0ae94", "#e8d8b4"];
  const LINE = [];
  for (let i = 0; i <= 90; i++) {
    const s = i / 90;
    LINE.push([34 + Math.sin(s * Math.PI * 2.6 + 0.3) * (8 + s * 7), 20 + s * 34, 2.6 + s * 4.6, s]);
  }
  const SEEN = new Map();
  function near(x, y) {
    const id = y * 100 + x;
    let hit = SEEN.get(id);
    if (!hit) SEEN.set(id, hit = measure(x, y));
    return hit;
  }
  function measure(x, y) {
    let best = 99, side = 0, s = 0;
    for (const [cx, cy, w, u] of LINE) {
      const d = Math.hypot(x - cx, (y - cy) * 1.5) / w;
      if (d < best) { best = d; side = (x - cx) / w; s = u; }
    }
    return [best, side, s];
  }
  for (let y = 6; y < 62; y++) for (let x = 4; x < 64; x++) near(x, y);
  function art(t) {
    const land = [[14, 16], [54, 16], [61, 56], [7, 56]];
    part(() => {
      poly(land, (x, y) => {
        if ((x * 11 + y * 17) % 29 === 0) return "#94d458";
        if ((x * 5 + y * 13) % 31 === 0) return "#469440";
        return y < 28 ? "#56a444" : "#66b448";
      });
    });
    part(() => {
      poly([[7, 56], [61, 56], [59, 61], [9, 61]], (x, y) => (x * 7 + y * 5) % 13 === 0 ? "#b4a692" : y < 58 ? "#8c5c38" : "#64402c");
    });
    poly(land, (x, y) => near(x - 3, y - 2)[0] < 1 ? "#2c6c34" : null);
    const band = (t * 2.5) % 120 - 20;
    const body = (x, y) => {
      const [d, side] = near(x, y);
      if (d >= 1) return null;
      const n = (x * 13 + y * 29 + (x * y) % 7) % 11;
      let l = 0.58 - side * 0.42;
      if (n < 2) l -= 0.22; else if (n > 8) l += 0.2;
      const k = x + y * 0.6 - band;
      if (k >= 0 && k < 6 && side < 0.2) l += 0.3;
      return pick(GRAVEL, l);
    };
    part(() => {
      for (let h = 2; h >= 1; h--) poly(land, (x, y) => near(x, y - h)[0] < 1 ? GRAVEL[h > 1 ? 0 : 1] : null);
      poly(land, body);
    }, "#2c2430");
    for (let i = 3; i <= 87; i++) {
      const [x, y, w, s] = LINE[i];
      rect(x - w * 0.2, y - 1, Math.max(1, Math.round(w * 0.35)), 2, i % 7 < 2 ? "#94d458" : "#56a444");
    }
    for (let i = 0; i < 8; i++) {
      const [x, y, w, s] = LINE[6 + i * 11];
      const sw = Math.round(wave(t, 24, -i * 0.8) * 1.4), L = 2 + Math.round(s * 3);
      line(x - 1, y - 1, x - 2 + sw, y - L, "#2c6c34");
      line(x, y - 1, x + sw, y - L - 1, "#c4f070");
      line(x + 1, y - 1, x + 2 + sw, y - L, "#469440");
    }
    for (const [x, y, r] of [[13, 46, 2.5], [54, 30, 2], [49, 51, 1.6], [18, 27, 1.5]]) {
      part(() => oval(x, y, r, r * 0.8, ball(x - 1, y - 1, r + 1, r + 1, GRAVEL.slice(1))), "#2c2430");
    }
    part(() => {
      poly([[14, 19], [14, 12], [19, 8], [25, 12], [31, 6], [38, 11], [45, 8], [54, 13], [54, 19], [46, 18], [38, 20], [26, 18]], (x, y) => y < 12 ? "#ffffff" : y < 16 ? "#d0ecfc" : "#8cc4ec");
      path([[20, 12], [22, 17]], "#5c94cc"); path([[34, 11], [33, 18]], "#5c94cc"); path([[46, 12], [48, 16]], "#5c94cc");
    });
    for (const [x, y] of [[11, 37], [17, 53], [55, 45], [52, 24], [14, 30]]) {
      const sw = Math.round(wave(t, 16, x));
      line(x, y, x + sw, y - 2, "#2c6c34");
      px(x + sw, y - 3, x % 2 ? "#fff48a" : "#ff9cc0");
    }
    rim();
    twinkle(t, 4, 24, 10, "#c8f4ff");
    twinkle(t, 24, 47, 11, "#c8f4ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_glacial_esker_ridge_16bit;
},
function(){
const bg_pottery_kiln_hillside_16bit = (() => {
  // 斜面に連なる登り窯から白煙が昇る里山の景　12fps・48コマ
  const N = 68, K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N), temp = new Uint32Array(N * N);
  const memo = new Map();
  let cur = main;

  function rgb(h) {
    let v = memo.get(h);
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
      memo.set(h, v);
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c, a = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) {
      for (let x = Math.floor(cx - R); x <= cx + R; x++) {
        const u = ((x - cx) * ca + (y - cy) * sa) / (rx + 0.35);
        const v = ((y - cy) * ca - (x - cx) * sa) / (ry + 0.35);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = rgb(edge);
    }
  }
  // 全体の外周を縁取り
  function rim() {
    temp.set(main);
    const k = rgb(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = k;
    }
  }
  function pick(r, l) { return r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))]; }
  // 左上からの光。色の並びは暗い順
  function ball(cx, cy, rx, ry, r) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(r, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)));
  }
  function roll(y0, y1, r) {
    return (x, y) => pick(r, Math.max(0, Math.cos(((y - y0) / (y1 - y0) * 2 - 0.6) * 1.15)));
  }
  function slope(x0, y0, x1, y1, r) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy;
    return (x, y) => pick(r, 1 - ((x - x0) * dx + (y - y0) * dy) / L);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function ease(t, a, b) {
    const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }
  function spark(x, y, r, c = "#ffe66d") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, Math.abs(i) < r ? W : c); px(x, y + i, Math.abs(i) < r ? W : c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    });
  }
  // t0 から8コマだけきらりと光る
  function twinkle(t, t0, x, y, c) {
    const d = (t - t0 + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }

  const TILE = ["#38303c", "#54485c", "#74667c", "#9c8ca0"];
  const CLAY = ["#7a3c28", "#a85c34", "#cc8048", "#e8a868"];
  function art(t) {
    const hill = (x) => 49 - (x - 8) * 0.56;
    part(() => {
      poly([[8, 7], [59, 7], [61, 10], [61, 57], [58, 61], [9, 61], [6, 58], [6, 10]],
        (x, y) => y < 14 ? "#4c9cec" : y < 22 ? "#70b8f4" : y < 30 ? "#9cd4fc" : "#c8ecff");
    }, null);
    poly([[6, 31], [15, 20], [23, 27], [31, 21], [44, 32], [52, 24], [61, 31], [61, 45], [6, 45]], (x, y) => y < 27 ? "#5c94a8" : "#4c8488");
    const cloud = Math.round(wave(t, 48) * 2);
    oval(17 + cloud, 14, 6, 2.4, "#ffffff"); oval(20 + cloud, 12, 3.5, 2.5, "#ffffff"); line(12 + cloud, 16, 22 + cloud, 16, "#d8f0ff");
    poly([[6, 46], [28, 35], [48, 18], [61, 22], [61, 57], [58, 61], [9, 61], [6, 58]], (x, y) => {
      const n = (x * 7 + y * 11) % 19;
      if (n < 2) return "#88c450";
      if (n === 7) return "#3c7434";
      return y < hill(x) + 8 ? "#64a840" : "#4c8c38";
    });
    for (const [x, y] of [[10, 41], [16, 37], [57, 27], [58, 37]]) {
      part(() => {
        poly([[x, y - 8], [x + 4, y + 1], [x - 4, y + 1]], (a, b) => a < x ? "#3c8c50" : "#24603c");
        line(x, y + 2, x, y + 3, "#5a3420");
      }, "#14302c");
    }
    const stages = [[13, 46], [23, 40], [33, 34]];
    part(() => {
      rect(45, 13, 6, 16, tube(45, 51, CLAY));
      rect(44, 12, 8, 3, CLAY[3]);
      for (let y = 18; y < 28; y += 4) line(45, y, 50, y, CLAY[0]);
    });
    for (let i = 2; i >= 0; i--) {
      const [x, y] = stages[i];
      part(() => {
        poly([[x + 1, y], [x + 4, y - 3], [x + 12, y - 3], [x + 15, y], [x + 15, y + 10], [x + 1, y + 10]], tube(x, x + 16, CLAY));
        for (let k = 3; k < 10; k += 3) line(x + 2, y + k, x + 14, y + k, CLAY[0]);
      });
      part(() => {
        poly([[x + 2, y - 7], [x + 14, y - 7], [x + 18, y - 1], [x - 1, y - 1]], (a, b) => b === y - 1 ? TILE[0] : (a - x + 16) % 3 === 0 ? TILE[1] : b < y - 5 ? TILE[3] : TILE[2]);
        line(x + 2, y - 7, x + 14, y - 7, "#c8b8cc");
      });
      const hot = (t + i * 5) % 16;
      part(() => {
        rect(x + 6, y + 3, 4, 5, hot < 5 ? "#fff07a" : hot < 11 ? "#ff8c24" : "#e0341c");
        if (hot < 11) rect(x + 7, y + 4, 2, 2, hot < 5 ? "#ffffff" : "#ffd040");
      }, "#3c140c");
      if (hot < 5) { px(x + 4, y + 5, "#ffb040"); px(x + 11, y + 5, "#ffb040"); }
    }
    const wood = (x, y) => {
      part(() => { oval(x, y, 2, 2, "#c89058"); px(x, y, "#7a4a24"); px(x - 1, y - 1, "#f0c890"); }, "#3c2010");
    };
    for (let i = 0; i < 5; i++) wood(32 + i * 5, 57);
    for (let i = 0; i < 4; i++) wood(34 + i * 5, 53);
    for (let i = 0; i < 2; i++) wood(50 + i * 5, 49);
    part(() => {
      for (const [x, y] of [[10, 58], [16, 58]]) { oval(x, y - 1, 2.5, 2.5, ball(x - 1, y - 2, 4, 4, ["#24485c", "#3c7088", "#68a4b4"])); rect(x - 1, y - 4, 3, 1, "#68a4b4"); }
    }, "#14242c");
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48, q = k / 48;
      const x = 48 - q * q * 22 + Math.sin(q * 7) * 1.5, y = 11 - Math.sin(q * 1.6) * 2;
      const r = 1.8 + Math.sin(Math.min(1, q * 1.2) * Math.PI) * 2.6;
      part(() => { oval(x, y, r, r * 0.8, ball(x - 1, y - 1, r + 1, r + 1, ["#c0c8e0", "#e4eaf8", "#ffffff"])); }, "#8c94b8");
    }
    rim();
    twinkle(t, 10, 55, 11);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_pottery_kiln_hillside_16bit;
}
]);
