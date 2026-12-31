window.pixelBatch("8581-16bit",[
function(){
const daily_glass_tea_warmer_candle_16bit = (() => {
  // 下から蝋燭で温める透明なティーウォーマー　12fps・48コマ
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

  const GLASS = ["#8fb8d4", "#b4d8ea", "#d6eef7", "#f2fcff"];
  const METAL = ["#5a5670", "#8b8aa6", "#bfc3da", "#f0f4ff"];
  function art(t) {
    const flick = [0, 1, 2, 1, 0, -1, 0, 1][t % 8] + (t % 12 < 6 ? 0 : 1);
    const sway = Math.round(wave(t, 12) + wave(t, 8, 1) * 0.6);
    part(() => {
      poly([[10, 30], [58, 30], [60, 44], [56, 54], [50, 58], [18, 58], [12, 54], [8, 44]], (x, y) => {
        const d = Math.hypot(x - 34, (y - 45) * 1.25);
        if (d < 10 + flick) return "#fff0b8";
        if (d < 15 + flick) return (x + y) % 2 ? "#fff0b8" : "#dcebe6";
        return x < 14 || x > 54 ? "#9cc4dc" : y > 53 ? "#b4d8ea" : "#d6eef7";
      });
    });
    part(() => {
      oval(34, 52, 11, 3.5, slope(23, 50, 45, 56, METAL));
      rect(23, 49, 23, 4, tube(23, 46, METAL));
      oval(34, 49, 11, 3, "#cfd3e6");
      oval(34, 49, 9, 2.3, "#fffdf2");
      line(27, 50, 41, 50, "#e9e0cc");
    });
    line(34, 49, 34, 46, K);
    const h = 11 + flick;
    part(() => {
      poly([[34 + sway, 47 - h], [37 + sway * 0.5, 47 - h * 0.55], [39, 43], [37, 47], [34, 48], [31, 47], [29, 43], [31 + sway * 0.5, 47 - h * 0.55]], "#ff8a1e");
      poly([[34 + sway * 0.7, 50 - h], [37, 43], [36, 46], [32, 46], [31, 43]], "#ffc93c");
      oval(34, 44, 1.6, 2.6, "#fff6b8");
      px(34, 46, "#7ac8ff");
    }, "#a8401c");
    line(11, 33, 10, 43, W, 2);
    line(11, 47, 14, 52, W);
    line(55, 34, 56, 40, "#f2fcff");
    line(19, 56, 30, 56, W);
    arc(34, 44, 24, 13, 0.6, 1.2, "#7fb0d0");
    part(() => {
      oval(34, 29, 25, 6.5, slope(12, 24, 56, 35, METAL));
      oval(34, 29, 20, 4.2, "#3a3148");
      for (let x = 18; x <= 50; x += 6) line(x, 25, x, 33, "#bfc3da");
      line(14, 29, 54, 29, "#bfc3da");
      arc(34, 29, 12, 2.8, 0, Math.PI * 2, "#8b8aa6");
    });
    arc(34, 29, 23, 5.4, 0.3, 2.8, "#f0f4ff");
    part(() => { for (const x of [16, 52]) rect(x - 2, 58, 5, 3, "#8b8aa6"); });
    rim();
    for (const [x, ph] of [[23, 0], [34, 2.2], [45, 4.1]]) {
      part(() => {
        for (let j = 0; j < 12; j++) {
          if ((j + 48 - Math.floor(t / 2) + Math.round(ph * 3)) % 8 >= 6) continue;
          const dx = Math.sin(j * 0.6 - t / 24 * Math.PI * 2 + ph) * 2;
          rect(x + dx, 20 - j, 2, 1, j < 6 ? "#ffc58a" : "#ffe2c0");
        }
      }, "#c9735a");
    }
    if (t % 24 < 8) spark(56, 25, [1, 2, 3, 3, 3, 2, 2, 1][t % 24]);
    twinkle(t, 14, 13, 36);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return daily_glass_tea_warmer_candle_16bit;
},
function(){
const fx_comet_orbit_twin_16bit = (() => {
  // 紅と蒼の双子流星が絡み合い巡る軌道光　12fps・48コマ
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

  const HOT = ["#8c1038", "#d01d3c", "#ff4a48", "#ff8a6a", "#ffd2b8"];
  const ICE = ["#1a237e", "#2350c8", "#2f8cff", "#62c8ff", "#d0f6ff"];
  function pos(a) {
    const r = 17 + 4 * Math.sin(a * 3);
    return [34 + Math.cos(a) * r, 34 + Math.sin(a) * r * 0.92];
  }
  function comet(a0, col) {
    part(() => {
      for (let k = 34; k >= 0; k--) {
        const [x, y] = pos(a0 - k * 0.068);
        const s = 4.6 * Math.pow(1 - k / 36, 0.8);
        oval(x, y, s, s, col[k > 26 ? 0 : k > 16 ? 1 : k > 7 ? 2 : 3]);
      }
      for (let k = 18; k >= 0; k--) {
        const [x, y] = pos(a0 - k * 0.068);
        line(x, y, x, y, col[k > 9 ? 3 : 4], k < 6 ? 2 : 1);
      }
    }, col[0] === HOT[0] ? "#3c0a22" : "#0e1140");
    const [x, y] = pos(a0);
    part(() => {
      oval(x, y, 5.2, 5.2, ball(x, y, 6, 6, col));
      oval(x - 1, y - 1, 1.8, 1.8, W);
    });
  }
  function art(t) {
    const a = t / 48 * Math.PI * 2 - 0.5;
    const q = 1 + wave(t, 12);
    part(() => {
      poly([[34, 26 - q], [36, 32], [42 + q, 34], [36, 36], [34, 42 + q], [32, 36], [26 - q, 34], [32, 32]], "#c79bff");
      oval(34, 34, 2.5 + q * 0.5, 2.5 + q * 0.5, W);
    }, "#4a2478");
    comet(a, HOT);
    comet(a + Math.PI, ICE);
    rim();
    for (let i = 0; i < 12; i++) {
      const k = (t + i * 11) % 24;
      if (k > 15) continue;
      const born = a - (k + 4) * 0.075 + (i % 2) * Math.PI;
      const [x, y] = pos(born);
      const d = (i % 4 < 2 ? 1 : -1) * (5 + k * 0.4);
      const sx = x + Math.cos(born) * d, sy = y + Math.sin(born) * d;
      const c = i % 2 ? (k < 8 ? "#d0f6ff" : "#2f8cff") : (k < 8 ? "#ffd2b8" : "#ff4a48");
      part(() => rect(sx, sy, k < 8 ? 2 : 1, k < 8 ? 2 : 1, c));
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return fx_comet_orbit_twin_16bit;
},
function(){
const gui_oxygen_bubble_bar_16bit = (() => {
  // 水中の残り酸素を泡粒で示す青ゲージUI　12fps・48コマ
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

  const FRAME = ["#3b4a78", "#566fa8", "#86a6da", "#c8e2ff"];
  const AQUA = ["#0f6ea8", "#18a4d8", "#3fd4f0", "#9cf2ff", "#e6ffff"];
  function bubble(x, y, r) {
    if (r < 1) return;
    part(() => {
      oval(x, y, r, r, ball(x + 1, y + 1, r + 1, r + 1, AQUA));
      if (r > 3) {
        arc(x, y, r - 1.4, r - 1.4, 0.3, 1.5, "#c4fbff");
        rect(x - r * 0.55, y - r * 0.55, 2, 2, W);
        px(x - r * 0.55 + 2.5, y - r * 0.55, W);
      }
    }, "#0a2a5c");
  }
  function art(t) {
    part(() => {
      poly([[10, 24], [58, 24], [61, 27], [61, 43], [58, 46], [10, 46], [7, 43], [7, 27]], roll(24, 47, FRAME));
    });
    part(() => {
      rect(11, 28, 47, 15, (x, y) => y < 31 ? "#12204a" : y > 40 ? "#2a4c8c" : "#1c3468");
      for (let x = 11; x < 58; x++) if ((x + Math.floor(t / 2)) % 12 < 5) px(x, 41 + Math.round(wave(x * 2 + t, 24)), "#3a6cb4");
    });
    line(13, 25, 55, 25, "#e8f4ff");
    for (const x of [8, 57]) {
      part(() => {
        rect(x - 1, 22, 5, 27, tube(x - 1, x + 4, ["#7a4a1c", "#b87a24", "#e8ae34", "#ffe07a"]));
        rect(x, 25, 2, 2, "#fff3bc"); rect(x, 44, 2, 2, "#fff3bc");
      });
    }
    const xs = [16, 25, 34, 43, 52];
    for (let i = 0; i < 4; i++) bubble(xs[i], 35 + Math.round(wave(t, 24, i * 1.3) * 1.4), 4.3);
    const y5 = 35 + Math.round(wave(t, 24, 5.2) * 1.4);
    if (t < 20) bubble(52, y5, 4.3);
    else if (t < 26) bubble(52 + (t % 2), 35, 4.3 + (t - 19) * 0.25);
    else if (t >= 36) bubble(52, 35 + Math.round((48 - t) / 3), 4.3 * ease(t, 36, 47));
    else arc(52, 35, 4, 4, 0, Math.PI * 2, "#3a6cb4");
    rim();
    if (t >= 26 && t < 36) {
      const d = t - 26;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + 0.4, r = 5 + d * 1.2;
        const x = Math.min(60, 52 + Math.cos(a) * r), y = 35 + Math.sin(a) * r * 1.4;
        if (d < 8) part(() => rect(x, y, d < 4 ? 2 : 1, d < 4 ? 2 : 1, "#c4fbff"), "#14648c");
      }
      if (d < 3) spark(52, 35, 4 - d, "#9cf2ff");
    }
    for (const [x, ph, up] of [[18, 0, true], [40, 19, true], [29, 33, true], [23, 9, false], [47, 27, false]]) {
      const k = (t + ph) % 48;
      const y = up ? 19 - k * 0.3 : 60 - k * 0.18;
      if (up ? k > 36 : k > 44) continue;
      const r = k < 12 ? 1.2 : 2.2;
      part(() => {
        oval(x + wave(t + ph, 16) * 1.5, y, r, r, "#9cf2ff");
        px(x + wave(t + ph, 16) * 1.5 - 1, y - 1, W);
      }, "#14648c");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gui_oxygen_bubble_bar_16bit;
},
function(){
const veh_suspended_monorail_car_16bit = (() => {
  // 屋根のレールにぶら下がり進む懸垂モノレール　12fps・48コマ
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

  const BLUE = ["#14367a", "#1f56b8", "#2f82ea", "#62b4ff"];
  const WHITE = ["#8d9cc0", "#bccae4", "#e8eefa", "#ffffff"];
  const STEEL = ["#333a52", "#505a78", "#7a86a6", "#b4c0da"];
  function art(t) {
    part(() => {
      rect(7, 9, 54, 8, (x, y) => y < 11 ? STEEL[3] : y > 14 ? STEEL[1] : STEEL[2]);
      for (let x = 7; x < 61; x++) if ((x - t + 96) % 12 === 0) { rect(x, 11, 2, 4, STEEL[0]); px(x, 11, "#e2eaff"); }
      line(7, 14, 60, 14, STEEL[0]);
    });
    const sw = Math.round(wave(t, 24) * 1.6), bob = Math.round(wave(t, 12) * 0.7);
    const ox = sw, oy = bob;
    for (const x of [22, 44]) {
      part(() => {
        poly([[x - 3, 17], [x + 4, 17], [x + 3 + ox, 28 + oy], [x - 2 + ox, 28 + oy]], tube(x - 3, x + 5, STEEL));
      });
      part(() => {
        for (const wx of [x - 4, x + 5]) {
          oval(wx, 17, 3.2, 3.2, "#2a2438");
          oval(wx, 17, 1.6, 1.6, "#aab4d0");
          const a = -t / 48 * Math.PI * 16;
          px(wx + Math.cos(a) * 1.5, 17 + Math.sin(a) * 1.5, W);
        }
      });
    }
    part(() => {
      poly([[17 + ox, 26 + oy], [54 + ox, 26 + oy], [60 + ox, 31 + oy], [60 + ox, 50 + oy], [56 + ox, 54 + oy],
        [14 + ox, 54 + oy], [8 + ox, 48 + oy], [9 + ox, 37 + oy]], (x, y) => {
        const v = y - oy;
        if (v < 30) return v < 28 ? WHITE[3] : WHITE[2];
        if (v < 43) return v < 32 ? WHITE[2] : WHITE[1];
        if (v < 45) return "#ffd23c";
        return pick(BLUE, v < 47 ? 0.9 : v < 50 ? 0.6 : v < 52 ? 0.35 : 0.1);
      });
    });
    part(() => rect(23 + ox, 24 + oy, 24, 3, tube(23, 47, BLUE)));
    const glassShine = (x, y) => {
      const k = (x - ox + y - oy - t * 2 + 192) % 48;
      if (k < 3) return "#d8f6ff";
      return y - oy < 37 ? "#3c5c9c" : "#24346a";
    };
    part(() => poly([[13 + ox, 33 + oy], [20 + ox, 32 + oy], [20 + ox, 41 + oy], [11 + ox, 41 + oy]], glassShine), "#2a3560");
    for (const x of [23, 35, 47]) part(() => rect(x + ox, 32 + oy, 9, 10, glassShine), "#2a3560");
    line(33 + ox, 31 + oy, 33 + ox, 52 + oy, "#7686b0");
    line(45 + ox, 31 + oy, 45 + ox, 52 + oy, "#7686b0");
    const lit = t % 16 < 8;
    part(() => { oval(12 + ox, 48 + oy, 2.6, 2.2, lit ? "#fff6a8" : "#ffd23c"); px(11 + ox, 47 + oy, W); }, "#6a4210");
    part(() => rect(56 + ox, 47 + oy, 2, 3, "#ff4a48"));
    part(() => rect(20 + ox, 54 + oy, 28, 2, STEEL[1]));
    rim();
    const len = 2;
    for (const d of [-1, 0, 1]) {
      line(7 + ox, 49 + oy + d * 3, 8 + ox - len, 49 + oy + d * (lit ? 5 : 4), "#ffd23c");
    }
    for (const [y, ph] of [[58, 0], [61, 20], [22, 33]]) {
      const x = 20 + (t * 2 + ph) % 44;
      part(() => rect(Math.min(x, 56), y, 5, 1, "#9fb4e0"), y === 22 ? null : "#4a5a8c");
    }
    twinkle(t, 10, 53, 30);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return veh_suspended_monorail_car_16bit;
},
function(){
const bld_japanese_tsukimi_pavilion_16bit = (() => {
  // 池へ突き出す朱欄干の和風月見台あずまや　12fps・48コマ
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

  const ROOF = ["#123c34", "#1c5a48", "#2c7c5c", "#54a878"];
  const VERM = ["#8a1c1c", "#c22f22", "#ec4c2a", "#ff8a58"];
  const PLANK = ["#4a2a22", "#7a4630", "#a86a40", "#d09a62"];
  function art(t) {
    part(() => { oval(55, 12, 5.5, 5.5, ball(54, 11, 8, 8, ["#f0c860", "#ffe488", "#fff5bc", "#ffffe8"])); px(56, 13, "#f0c860"); px(53, 10, "#ffffff"); }, "#8a6a2c");
    part(() => {
      oval(33, 54, 28, 8, (x, y) => y < 52 ? "#1f4a8c" : y < 57 ? "#2a62aa" : "#3c80c4");
    });
    for (let i = 0; i < 9; i++) {
      const x = 9 + (i * 17) % 46, y = 53 + (i * 3) % 8;
      const d = Math.round(wave(t, 24, i * 2.1) * 2);
      line(x + d, y, x + d + 2 + (i % 3), y, i % 3 ? "#8ac4f0" : "#d8f4ff");
    }
    for (let y = 55; y < 61; y++) {
      const d = Math.round(wave(t + y * 5, 16) * 1.3);
      line(44 + d, y, 49 + d, y, y % 2 ? "#ffd878" : "#e89a58");
      if (y < 59) line(17 - d, y, 19 - d, y, "#c2503c");
    }
    part(() => {
      for (const x of [13, 25, 39, 50]) rect(x, 46, 3, 10, tube(x, x + 3, PLANK));
      line(14, 50, 51, 50, PLANK[1]);
    });
    part(() => {
      rect(16, 24, 3, 20, tube(16, 19, VERM));
      rect(45, 24, 3, 20, tube(45, 48, VERM));
      rect(19, 27, 26, 12, (x, y) => (x - 19) % 6 === 0 || y === 33 ? "#8a5a3c" : "#f6e6bc");
      rect(19, 27, 26, 2, "#b08060");
      rect(19, 39, 26, 5, "#5a3428");
    });
    part(() => {
      rect(9, 44, 47, 4, (x, y) => y === 44 ? PLANK[3] : (x % 6 === 0 ? PLANK[0] : PLANK[2]));
    });
    part(() => {
      rect(9, 37, 47, 2, (x, y) => y === 37 ? VERM[3] : VERM[2]);
      rect(10, 41, 45, 1, VERM[1]);
      for (let x = 10; x <= 54; x += 7) {
        rect(x, 36, 2, 8, VERM[2]);
        rect(x, 35, 2, 2, "#f0c040");
      }
    });
    part(() => {
      poly([[22, 13], [42, 13], [49, 20], [57, 23], [58, 26], [52, 27], [12, 27], [6, 26], [7, 23], [15, 20]], (x, y) => {
        if (y >= 26) return ROOF[0];
        const rib = (x - 32) - (x - 32) * (27 - y) / 40;
        const m = ((Math.round(rib) % 4) + 4) % 4;
        return m === 0 ? ROOF[0] : m === 1 ? ROOF[3] : x < 34 ? ROOF[2] : ROOF[1];
      });
      line(8, 26, 56, 26, "#d8b050");
    });
    part(() => {
      rect(22, 11, 21, 3, (x, y) => y === 11 ? ROOF[3] : ROOF[1]);
      rect(20, 10, 3, 4, ROOF[1]); rect(42, 10, 3, 4, ROOF[1]);
      oval(32, 9, 2, 2, ball(31, 8, 3, 3, ["#a87020", "#e8b038", "#ffe88a"]));
    });
    const sw = wave(t, 24) * 1.5, lx = 52 + Math.round(sw), glow = (t % 16) < 8;
    line(52, 27, lx, 30, K);
    part(() => {
      oval(lx, 35, 4.2, 4.8, ball(lx - 1, 34, 6, 7, glow ? ["#f8b858", "#ffd878", "#fff0b0", "#ffffe0"] : ["#e8c090", "#f8dcb0", "#fff2d8", "#ffffff"]));
      line(lx - 3, 33, lx + 3, 33, "#e0a868");
      line(lx - 3, 37, lx + 3, 37, "#e0a868");
      rect(lx - 2, 29, 5, 2, "#4a2a22");
      rect(lx - 2, 40, 5, 2, "#4a2a22");
      line(lx, 42, lx + Math.round(sw * 0.6), 44, "#e83c2c");
    });
    rim();
    if (glow) for (const [dx, dy] of [[-7, 0], [7, 0], [6, 6], [6, -5]]) px(lx + dx, 35 + dy, "#ffd23c");
    twinkle(t, 6, 10, 11);
    twinkle(t, 30, 9, 58, "#8ac4f0");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bld_japanese_tsukimi_pavilion_16bit;
},
function(){
const eq_porcelain_blue_gauntlet_16bit = (() => {
  // 青花の染付模様が美しい白磁の聖籠手　12fps・48コマ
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

  const PORC = ["#8290b8", "#b0bcda", "#dce3f4", "#f6f8ff", "#ffffff"];
  const COBALT = "#1d3a96", COB2 = "#4a78d8";
  const GILT = ["#8a5a14", "#c89028", "#f4c848", "#fff0a0"];
  function art(t) {
    const curl = 0.5 - 0.5 * Math.cos(t / 48 * Math.PI * 2);
    const band = (t * 3) % 144 - 24;
    const glaze = (base) => (x, y) => {
      const k = x + y * 0.8 - band - 20;
      return k >= 0 && k < 3 ? W : base(x, y);
    };
    const fingers = [[20, 15], [27, 10], [34, 9], [41, 13]];
    part(() => {
      poly([[44, 35], [50, 30 + curl * 2], [53 - curl * 2, 23 + curl * 3], [57 - curl * 2, 24 + curl * 3], [56, 34], [50, 42], [45, 44]], glaze(slope(44, 26, 58, 40, PORC)));
      line(48, 33 + curl, 54, 36 + curl, GILT[2]);
      line(49, 37, 52, 34, COB2);
    });
    fingers.forEach(([x, top], i) => {
      const y = top + Math.round(curl * (4 + (i % 2)));
      part(() => {
        poly([[x + 1, y], [x + 4, y], [x + 6, y + 3], [x + 6, 32], [x, 32], [x, y + 3]], glaze(tube(x, x + 6, PORC)));
        const j1 = Math.round(y + (30 - y) * 0.34), j2 = Math.round(y + (30 - y) * 0.68);
        line(x, j1, x + 6, j1, GILT[2]); line(x, j1 + 1, x + 6, j1 + 1, GILT[0]);
        line(x, j2, x + 6, j2, GILT[2]); line(x, j2 + 1, x + 6, j2 + 1, GILT[0]);
        px(x + 3, y + 3, COB2); px(x + 2, j1 + 3, COBALT); px(x + 4, j1 + 3, COBALT); px(x + 3, j1 + 4, COB2);
      });
    });
    part(() => {
      poly([[19, 30], [48, 29], [49, 38], [45, 46], [22, 46], [18, 38]], glaze(slope(20, 28, 46, 50, PORC)));
      for (const x of [23, 30, 37, 44]) { oval(x, 32, 2.5, 1.8, GILT[1]); px(x - 1, 31, GILT[3]); }
      arc(33, 40, 7, 4.5, 0, Math.PI * 2, COBALT);
      oval(33, 40, 2.6, 2.2, COB2);
      px(33, 40, GILT[3]);
      for (const [x, y] of [[24, 39], [42, 39]]) {
        arc(x, y, 2.5, 2.5, -1.2, 3.2, COBALT);
        px(x, y, COB2); px(x + (x < 33 ? -2 : 2), y + 3, COBALT);
      }
    });
    part(() => {
      poly([[21, 46], [46, 46], [55, 61], [34, 58], [12, 61]], glaze(tube(12, 55, PORC)));
      path([[16, 57], [21, 52], [25, 55], [30, 50], [34, 54], [38, 50], [43, 55], [47, 52], [51, 57]], COBALT, 1);
      for (const [x, y, d] of [[21, 50, -1], [30, 55, 1], [38, 55, -1], [47, 50, 1]]) {
        oval(x, y, 1.6, 1.6, COB2); px(x + d * 2, y - 1, COBALT); px(x, y, "#c8dcff");
      }
      line(13, 60, 34, 57, GILT[2]); line(34, 57, 54, 60, GILT[2]);
    });
    part(() => {
      rect(19, 45, 30, 4, (x, y) => y === 45 ? GILT[3] : y === 48 ? GILT[0] : GILT[2]);
      for (let x = 22; x < 48; x += 6) rect(x, 46, 2, 2, COBALT);
    });
    rim();
    twinkle(t, 4, 14, 18);
    twinkle(t, 22, 53, 13);
    twinkle(t, 36, 44, 51);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return eq_porcelain_blue_gauntlet_16bit;
},
function(){
const nat_porcelain_fungus_cluster_16bit = (() => {
  // 濡れた白磁のように透き通るヌメリツバタケ　12fps・48コマ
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

  const PEARL = ["#94aac6", "#bcd2e4", "#dcecf6", "#f4fbff", "#ffffff"];
  function shroom(x, y, r, h, lean, stemH) {
    part(() => {
      poly([[x - 2, y + 1], [x + 3, y + 1], [x + 3 - lean, y + stemH], [x - 2 - lean, y + stemH]], tube(x - 3, x + 4, PEARL));
      line(x - 2 - lean, y + stemH - 3, x + 2 - lean, y + stemH - 3, "#a8bcd0");
    }, "#3c3450");
    part(() => {
      const p = [];
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI + i / 14 * Math.PI;
        p.push([x + Math.cos(a) * r, y + Math.sin(a) * h]);
      }
      p.push([x + r - 2, y + 3], [x, y + 4], [x - r + 2, y + 3]);
      poly(p, ball(x - r * 0.1, y - h * 0.3, r * 1.2, h * 1.5, PEARL));
      for (let i = -r + 3; i <= r - 3; i += 3) line(x + i * 0.45, y + 2, x + i, y + 1, "#a0b4d0");
      line(x - r + 1, y, x + r - 1, y, "#e8f6ff");
      arc(x, y, r - 3, h - 3, 3.55, 4.3, W, 2);
      px(x + r - 4, y - 2, W);
      px(x + 2, y - h + 3, "#cfe2f0");
    }, "#3c3450");
  }
  function art(t) {
    part(() => {
      poly([[6, 50], [20, 47], [44, 50], [56, 45], [62, 48], [60, 55], [46, 60], [22, 59], [7, 58]], roll(46, 61, ["#38261e", "#544034", "#76604a", "#9a8264"]));
      for (const [x, y] of [[15, 55], [33, 56], [48, 53]]) { line(x, y, x + 6, y, "#38261e"); line(x + 1, y + 1, x + 5, y + 1, "#b09878"); }
      oval(9, 54, 3, 4, "#c8a878"); oval(9, 54, 1.5, 2, "#8a6a48");
    });
    part(() => {
      for (const [x, y, rx] of [[17, 50, 7], [27, 51, 6], [44, 52, 8], [55, 48, 5]]) {
        oval(x, y, rx, 2.6, (a, b) => (a * 5 + b * 7) % 11 < 3 ? "#9ccc48" : b < y ? "#6ea838" : "#40742c");
      }
    }, "#1e3a1c");
    const s = Math.round(wave(t, 48) * 1);
    shroom(46 + s, 31, 12, 11, s + 2, 19);
    shroom(25 - s, 25, 17, 15, -s - 3, 26);
    shroom(39, 43 + (t % 48 < 24 ? 0 : 1), 8, 7, 0, 10);
    shroom(14, 43, 6, 6, -2, 8);
    rim();
    const dx = 11 - s, dy = 28;
    if (t < 30) {
      const g = 1 + ease(t, 0, 26) * 1.6;
      part(() => { oval(dx, dy + g, g * 0.8, g, "#8ae0ff"); px(dx - 1, dy + g - 1, W); }, "#1c5a8c");
    } else if (t < 40) {
      const k = t - 30, y = dy + 3 + k * k * 0.3;
      part(() => { oval(dx, y, 1.6, 2.6, "#8ae0ff"); px(dx - 1, y - 1, W); }, "#1c5a8c");
    } else {
      const k = t - 40;
      for (const d of [-1, 1]) part(() => rect(dx + d * (2 + k * 0.6), 59 - Math.round(Math.sin(k / 8 * Math.PI) * 4), 1, 1, "#c4f2ff"), "#1c5a8c");
    }
    twinkle(t, 8, 19, 15, "#8ae0ff");
    twinkle(t, 26, 52, 24, "#8ae0ff");
    twinkle(t, 40, 37, 39, "#8ae0ff");
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_porcelain_fungus_cluster_16bit;
},
function(){
const mon_paper_fan_sparrow_16bit = (() => {
  // 広げた和扇が両翼になった朱色の扇雀精　12fps・48コマ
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

  const DOWN = ["#b8aec8", "#dcd4e4", "#f8f2f4", "#ffffff"];
  const PAPER = ["#b47a1c", "#dca42c", "#f6c844", "#ffe478"];
  function fan(cx, cy, side, flap) {
    const mid = side < 0 ? Math.PI + flap : -flap, spread = 0.88;
    const R = 18;
    part(() => {
      for (let y = cy - R - 1; y <= cy + R + 1; y++) {
        for (let x = cx - R - 1; x <= cx + R + 1; x++) {
          const d = Math.hypot(x - cx, y - cy);
          let a = Math.atan2(y - cy, x - cx) - mid;
          a = Math.atan2(Math.sin(a), Math.cos(a));
          if (Math.abs(a) > spread || d < 3) continue;
          const u = (a + spread) / (spread * 2) * 7, fold = u % 1;
          if (d > R + Math.sin(fold * Math.PI) * 1) continue;
          if (d < 8) { if (fold < 0.3) px(x, y, "#7a3a20"); else if (d > 6) px(x, y, "#a85a2c"); continue; }
          if (d > R - 2) { px(x, y, "#d8382c"); continue; }
          const sun = Math.hypot(d - 12.5, a * 11);
          if (sun < 3.6) px(x, y, sun < 1.6 ? "#ff7848" : "#e0402c");
          else px(x, y, fold < 0.22 ? PAPER[0] : fold < 0.55 ? PAPER[3] : PAPER[2]);
        }
      }
      for (const e of [-spread, spread]) line(cx, cy, cx + Math.cos(mid + e) * R, cy + Math.sin(mid + e) * R, "#8a3420", 2);
    });
  }
  function art(t) {
    const flap = wave(t, 16) * 0.48;
    const b = Math.round(-wave(t, 16, -0.9) * 2);
    fan(25, 36 + b, -1, flap);
    fan(43, 36 + b, 1, flap);
    part(() => {
      poly([[30, 48 + b], [34, 46 + b], [38, 48 + b], [41, 57 + b], [34, 54 + b], [27, 57 + b]], "#c8432c");
      line(34, 50 + b, 34, 53 + b, "#ffd24a");
    });
    part(() => oval(34, 38 + b, 13, 13.5, ball(32, 35 + b, 17, 17, DOWN)));
    part(() => {
      oval(34, 29 + b, 9, 5, ball(32, 27 + b, 11, 7, ["#8a1c1c", "#c22f22", "#ec4c2a", "#ff8a58"]));
      line(31, 27 + b, 37, 27 + b, "#ffd24a");
    }, "#4a1420");
    part(() => {
      line(34, 25 + b, 34 + Math.round(wave(t, 24) * 2), 19 + b, "#ffd24a", 2);
      oval(34 + Math.round(wave(t, 24) * 2), 18 + b, 2, 2, "#e83c2c");
    });
    const blink = t >= 36 && t < 39;
    for (const x of [28, 39]) {
      if (blink) line(x - 1, 38 + b, x + 2, 38 + b, K);
      else { rect(x, 35 + b, 2, 5, K); rect(x - 1, 36 + b, 4, 3, K); rect(x, 36 + b, 1, 2, W); }
    }
    oval(25, 42 + b, 2.6, 1.6, "#ff9cae");
    oval(43, 42 + b, 2.6, 1.6, "#ff9cae");
    part(() => {
      poly([[31, 40 + b], [34, 39 + b], [37, 40 + b], [34, 45 + b]], "#f49a24");
      line(32, 41 + b, 36, 41 + b, "#a84c14");
      px(33, 40 + b, "#ffd878");
    }, "#6a2c10");
    arc(34, 41 + b, 8, 8, 0.9, 2.25, "#dcd4e4");
    part(() => { for (const x of [29, 39]) rect(x - 1, 52 + b, 3, 2, "#f49a24"); }, "#6a2c10");
    rim();
    for (let i = 0; i < 4; i++) {
      const k = (t + i * 12) % 48;
      const x = [13, 52, 22, 47][i] + wave(t + i * 7, 16) * 2, y = 49 + k * 0.25;
      if (k < 40) part(() => { rect(x, y, 2, 1, "#ffd24a"); px(x + 1, y + 1, "#ff8a3c"); }, "#8a4a14");
    }
    twinkle(t, 4, 14, 13);
    twinkle(t, 26, 54, 14);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mon_paper_fan_sparrow_16bit;
},
function(){
const char_candle_dipper_artisan_16bit = (() => {
  // 吊り枠で何本も蜜蝋燭を浸す蝋燭づくり職人　12fps・48コマ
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

  const SKIN = ["#c87a5c", "#eea482", "#ffc8a4", "#ffe2c8"];
  const APRON = ["#4a2418", "#763a22", "#a25a30", "#c88250"];
  const WAX = ["#a86410", "#d89018", "#f8bc2c", "#ffe070", "#fff6bc"];
  const COPPER = ["#4a2030", "#7a3a34", "#ae5c3c", "#da8a54", "#ffc088"];
  function art(t) {
    const lift = 0.5 + 0.5 * Math.cos(t / 48 * Math.PI * 2);
    const fy = 21 - Math.round(lift * 9);
    const surf = 46;
    part(() => {
      rect(9, 53, 6, 7, "#5a3a5c"); rect(19, 53, 6, 7, "#4a2c4c");
      rect(8, 59, 8, 3, "#4a2418"); rect(19, 59, 8, 3, "#4a2418");
    });
    part(() => {
      poly([[10, 34], [23, 34], [28, 54], [6, 54]], tube(6, 29, ["#24584c", "#327460", "#469276", "#6cb894"]));
    });
    part(() => {
      poly([[12, 37], [22, 37], [25, 54], [9, 54]], tube(9, 26, APRON));
      rect(13, 45, 9, 5, APRON[1]); line(13, 45, 21, 45, APRON[3]);
      line(13, 34, 13, 37, APRON[2], 1); line(21, 34, 21, 37, APRON[2], 1);
    });
    part(() => oval(17, 25, 10, 10, ball(15, 23, 13, 13, SKIN)));
    part(() => {
      poly([[6, 25], [7, 17], [12, 13], [22, 13], [27, 18], [28, 23], [22, 20], [16, 21], [11, 20], [10, 28], [8, 30]], slope(8, 13, 26, 28, ["#4a2014", "#6c3018", "#944820", "#bc6a30"]));
      line(11, 15, 18, 14, "#d8884c");
    });
    part(() => { rect(7, 17, 21, 3, "#f4e8cc"); line(7, 19, 27, 19, "#d0bc94"); oval(8, 20, 1.6, 1.6, "#f4e8cc"); });
    if (t >= 30 && t < 33) { line(14, 27, 17, 27, K); line(22, 27, 24, 27, K); }
    else { rect(15, 25, 2, 4, K); rect(22, 25, 2, 4, K); px(15, 25, W); px(22, 25, W); }
    oval(13, 30, 1.8, 1, "#f48a80"); oval(25, 30, 1.2, 1, "#f48a80");
    line(18, 31, 21, 31, "#8a3430");
    px(19, 32, "#8a3430"); px(20, 32, "#8a3430");
    const barX = 31, barY = fy;
    part(() => {
      line(45, barY - 5, 34, barY, "#e8d4a4");
      line(45, barY - 5, 56, barY, "#e8d4a4");
    }, null);
    for (let i = 0; i < 6; i++) {
      const x = barX + 1 + i * 5, bottom = barY + 27;
      line(x + 1, barY + 3, x + 1, barY + 6, "#fff8e8");
      part(() => {
        for (let y = barY + 7; y <= Math.min(bottom, surf); y++) {
          px(x, y, WAX[i % 2 ? 3 : 4]);
          px(x + 1, y, WAX[i % 2 ? 1 : 2]);
        }
      }, "#5c300c");
    }
    part(() => {
      rect(barX - 1, barY, 31, 3, (x, y) => y === barY ? "#e0a860" : y === barY + 2 ? "#7a4a24" : "#b47838");
      for (let i = 0; i < 6; i++) px(barX + 2 + i * 5, barY + 1, "#4a2a14");
      oval(45, barY - 5, 2, 2, "#b87a24");
    });
    part(() => {
      poly([[30, 46], [60, 46], [59, 56], [55, 61], [35, 61], [31, 56]], tube(29, 62, COPPER));
      for (const x of [33, 39, 45, 51, 57]) px(x, 51, "#ffe0b0");
      line(31, 55, 59, 55, COPPER[1]);
    });
    part(() => {
      oval(45, 46, 15.5, 3.5, COPPER[3]);
      oval(45, 46, 13.5, 2.3, WAX[2]);
    });
    line(35, 45, 43, 44, WAX[4]);
    for (let i = 0; i < 6; i++) {
      const x = barX + 1 + i * 5;
      if (barY + 27 >= 46) {
        for (let k = 0; k < 2; k++) { px(x + k, 45, WAX[3 - k]); px(x + k, 46, WAX[3 - k]); }
        px(x - 1, 46, WAX[4]); px(x + 3, 46, WAX[4]);
      } else {
        const d = (t * 2 + i * 7) % 16, y = barY + 28 + d * 0.6;
        if (y < 44) part(() => rect(x + 1, y, 1, 2, WAX[3]), "#5c300c");
      }
    }
    const sh = Math.round((t * 0.75) % 36);
    line(32 + sh % 24, 47, 35 + sh % 24, 47, WAX[4]);
    part(() => {
      line(23, 37, 29, barY + 6, "#469276", 4);
      oval(30, barY + 3, 2.6, 2.6, ball(29, barY + 2, 4, 4, SKIN));
    });
    part(() => {
      line(11, 37, 14, 43, "#327460", 3);
      line(14, 43, 26, barY + 13, "#327460", 3);
      oval(28, barY + 11, 2.2, 2.2, SKIN[2]);
    });
    rim();
    twinkle(t, 20, 59, 16);
    twinkle(t, 42, 38, 38);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return char_candle_dipper_artisan_16bit;
},
function(){
const med_dental_articulator_16bit = (() => {
  // 歯の噛み合わせを再現する咬合器　12fps・48コマ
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

  const METAL = ["#4c4a66", "#777c9c", "#aab2cc", "#dce4f6", "#ffffff"];
  const PLASTER = ["#c0ac94", "#dcccb0", "#f2e8d0", "#fffaea"];
  const GUM = ["#b04a60", "#e0707c", "#ff9c9c"];
  const TOOTH = ["#b8bcd0", "#e8ecf4", "#ffffff"];
  function art(t) {
    const u = (t + 20) % 48;
    const open = Math.round(9 * (u < 24 ? ease(u, 4, 22) : 1 - ease(u, 28, 46)));
    const uy = -open + 0;
    part(() => {
      rect(9, 14, 5, 44, tube(9, 14, METAL));
      rect(54, 14, 5, 44, tube(54, 59, METAL));
      oval(11, 13, 3.5, 3.5, ball(10, 12, 5, 5, METAL));
      oval(56, 13, 3.5, 3.5, ball(55, 12, 5, 5, METAL));
    });
    part(() => {
      rect(8, 56, 52, 5, roll(56, 61, METAL));
      rect(12, 55, 44, 2, METAL[2]);
    });
    part(() => poly([[18, 46], [50, 46], [53, 56], [15, 56]], slope(20, 44, 44, 60, PLASTER)));
    part(() => {
      poly([[16, 43], [22, 41], [46, 41], [52, 43], [50, 49], [18, 49]], (x, y) => y < 45 ? GUM[2] : y < 47 ? GUM[1] : GUM[0]);
    });
    const xs = [16, 21, 26, 31, 36, 41, 46];
    xs.forEach((x, i) => {
      const h = [5, 6, 7, 7, 7, 6, 5][i];
      part(() => {
        const top = 43 - h + Math.abs(i - 3) * 0;
        poly([[x + 1, top], [x + 4, top], [x + 5, top + 2], [x + 5, 43], [x, 43], [x, top + 2]], (a, b) => a - x >= 4 ? TOOTH[0] : a - x === 1 ? TOOTH[2] : TOOTH[1]);
      }, "#6a5a78");
    });
    part(() => poly([[18, 16 + uy + 2], [50, 18 + uy], [47, 26 + uy], [21, 26 + uy]], slope(22, 14 + uy, 44, 30 + uy, PLASTER)));
    part(() => {
      poly([[18, 25 + uy], [50, 25 + uy], [52, 30 + uy], [46, 32 + uy], [22, 32 + uy], [16, 30 + uy]], (x, y) => y - uy < 27 ? GUM[0] : y - uy < 29 ? GUM[1] : GUM[2]);
    });
    [18, 23, 28, 33, 38, 43].forEach((x, i) => {
      const h = [5, 6, 7, 7, 6, 5][i];
      part(() => {
        const bot = 31 + h + uy;
        poly([[x, 31 + uy], [x + 5, 31 + uy], [x + 5, bot - 2], [x + 4, bot], [x + 1, bot], [x, bot - 2]], (a, b) => a - x >= 4 ? TOOTH[0] : a - x === 1 ? TOOTH[2] : TOOTH[1]);
      }, "#6a5a78");
    });
    part(() => {
      rect(9, 13 + uy + 2, 50, 4, roll(15 + uy, 19 + uy, METAL));
      oval(34, 17 + uy, 3, 3, ball(33, 16 + uy, 4, 4, ["#8a5a14", "#c89028", "#f4c848", "#fff0a0"]));
      px(34, 17 + uy, "#6a4210");
    });
    for (const x of [11, 56]) {
      part(() => {
        oval(x, 17 + uy, 3, 3, ball(x - 1, 16 + uy, 4, 4, METAL));
        px(x, 17 + uy, K);
      });
      part(() => { oval(x, 50, 2.4, 2.4, "#aab2cc"); line(x - 1, 50, x + 1, 50, "#4c4a66"); });
    }
    rim();
    if (u >= 46 || u < 4) spark(34, 40, [2, 3, 4, 3, 2, 1][(u + 2) % 48]);
    twinkle(t, 12, 57, 8);
    twinkle(t, 30, 22, 58);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return med_dental_articulator_16bit;
}
]);
