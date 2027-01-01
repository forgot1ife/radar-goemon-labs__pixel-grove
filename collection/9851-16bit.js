window.pixelBatch("9851-16bit",[
function(){
const nat_bamboo_shoot_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  const memo = {};
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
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
  // 部品ごとに輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const e = typeof edge === "string" ? C(edge) : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体の外周を縁取る
  function outline() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        temp[i] = !main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N]) ? 1 : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function wave(t, period = 48, phase = 0) { return Math.sin(t / period * TAU + phase); }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function spark(x, y, r, c = "#ffe45c") {
    if (r < 1) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }
  const HUSK = ["#3c160c", "#642a14", "#8c4620", "#b06a30", "#d89452", "#f4c888"];
  const GRN = ["#1c5a24", "#3c8c2c", "#6cbc34", "#b0e448", "#ecff90"];
  function hop(t) {
    const k = t % 24;
    return [1, 0.97, 0.94, 0.92, 0.94, 0.99, 1.04, 1.07, 1.08, 1.07, 1.04, 1.01, 0.99, 0.98, 0.99, 1][k] || 1;
  }
  function solid(t) {
    const sy = hop(t), sx = 1 + (1 - sy) * 0.8;
    const M = (x, y) => [36 + (x - 36) * sx, 63 - (63 - y) * sy];
    const P = (pts) => pts.map((p) => M(p[0], p[1]));
    const blade = (bx, by, mx, my, tx, ty) => {
      part(() => poly(P([[bx - 3, by], [mx - 2, my], [tx, ty], [mx + 2, my + 1], [bx + 3, by]]), GRN[2]), "#0e3018");
      path(P([[bx - 1, by - 1], [mx - 1, my], [tx, ty + 1]]), GRN[3]);
      path(P([[bx + 2, by - 1], [mx + 1, my + 1]]), GRN[1]);
    };
    const husk = (pts, x0, x1, ridge) => {
      part(() => poly(P(pts), (x, y) => {
        const u = (x - x0) / (x1 - x0);
        let i = u < 0.18 ? 4 : u < 0.45 ? 3 : u < 0.75 ? 2 : 1;
        if ((x * 7 + y * 13) % 23 === 0) i--;
        return HUSK[Math.max(0, i)];
      }), "#2a100c");
      for (const r of ridge) path(P(r), HUSK[1]);
      path(P(pts.slice(0, 3)), HUSK[5]);
    };
    part(() => oval(36, 63, 29, 4, ball(36, 61, 30, 8, ["#3a2014", "#54301c", "#744828", "#94643a"])), "#251010");
    blade(36, 18, 36, 14, 38, 10);
    blade(33, 20, 28, 17, 25, 12);
    blade(39, 21, 45, 18, 49, 14);
    husk([[36, 11], [41, 19], [45, 29], [46, 40], [27, 40], [28, 27], [32, 19]], 27, 46, [[[35, 17], [33, 26], [33, 36]], [[39, 20], [41, 30], [41, 38]]]);
    blade(44, 27, 49, 23, 54, 22);
    husk([[45, 24], [46, 34], [49, 46], [47, 50], [25, 50], [27, 40], [35, 34]], 25, 49, [[[43, 31], [43, 40], [42, 48]], [[35, 37], [32, 43], [31, 48]]]);
    blade(27, 35, 22, 30, 17, 30);
    husk([[27, 31], [37, 40], [46, 48], [50, 56], [21, 56], [23, 44]], 21, 50, [[[28, 37], [28, 46], [27, 54]], [[34, 42], [37, 48], [39, 54]]]);
    blade(49, 41, 53, 37, 59, 36);
    husk([[50, 38], [52, 48], [53, 57], [49, 62], [28, 62], [30, 52], [40, 47]], 28, 53, [[[48, 44], [47, 52], [45, 60]], [[40, 50], [36, 55], [35, 60]]]);
    blade(22, 45, 17, 41, 13, 41);
    husk([[21, 42], [29, 49], [40, 57], [43, 62], [20, 62], [17, 54]], 17, 43, [[[22, 48], [23, 54], [25, 60]], [[29, 52], [32, 56], [34, 60]]]);
    for (let i = 0; i < 9; i++) {
      const x = 22 + i * 3.5, y = 61 - (i % 2);
      const p = M(x, y);
      rect(p[0], p[1], 2, 2, "#8c2c48"); px(p[0], p[1], "#e87490");
    }
    for (const [x, y, r] of [[13, 64, 2], [58, 64, 2.4], [48, 65, 1.4], [24, 65, 1.2]]) {
      part(() => oval(x, y, r, r * 0.8, ball(x, y, r, r, ["#6a5c50", "#9a8c7c", "#d0c4b0"])), "#251010");
    }
    part(() => { path([[9, 63], [7, 57]], GRN[2], 2); path([[11, 63], [11, 55]], GRN[3], 2); path([[62, 63], [66, 56]], GRN[2], 2); path([[61, 63], [60, 58]], GRN[3], 2); }, "#0e3018");
    const gy = 58 - (t % 48) * 1.3;
    for (let i = 0; i < 5; i++) {
      const p = M(23 + i * 1.5 + (58 - gy) * 0.18, gy - i * 1.5);
      if (gy > 30) { px(p[0], p[1], "#fff0cc"); px(p[0] + 1, p[1], "#f4c888"); }
    }
  }
  function effects(t) {
    const k = t % 24;
    if (k >= 6 && k < 13) {
      const o = (k - 6) * 0.5;
      line(19 - o, 18, 22 - o, 21, "#ffd448", 2);
      line(53 + o, 7, 50 + o, 10, "#ffd448", 2);
      line(15 - o, 26, 19 - o, 27, "#ffd448", 2);
    }
    twinkle(t, 14, 55, 14);
    twinkle(t, 38, 15, 20);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    solid(t);
    outline();
    effects(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_bamboo_shoot_16bit;
},
function(){
const nat_green_bush_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  const memo = {};
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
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
  // 部品ごとに輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const e = typeof edge === "string" ? C(edge) : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体の外周を縁取る
  function outline() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        temp[i] = !main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N]) ? 1 : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function wave(t, period = 48, phase = 0) { return Math.sin(t / period * TAU + phase); }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function spark(x, y, r, c = "#ffe45c") {
    if (r < 1) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }
  const LEAF = [
    ["#0e3a28", "#185434", "#22703a", "#318c40"],
    ["#185434", "#267638", "#3c983c", "#5cb844", "#86d454"],
    ["#22703a", "#3c983c", "#62bc46", "#92da54", "#c8f070"]
  ];
  const CLUMPS = [
    [22, 29, 12, 11, 0], [50, 28, 12, 11, 0], [36, 21, 13, 11, 1], [17, 44, 10, 10, 0], [55, 43, 10, 10, 0],
    [26, 39, 12, 11, 1], [48, 40, 12, 11, 1], [36, 33, 12, 10, 2], [19, 53, 11, 8, 1], [53, 53, 11, 8, 1], [36, 52, 15, 9, 1]
  ];
  function solid(t) {
    part(() => {
      path([[32, 66], [34, 56], [28, 50]], "#6a3c1c", 3);
      path([[40, 66], [38, 56], [45, 50]], "#6a3c1c", 3);
    });
    CLUMPS.forEach(([x0, y0, rx, ry, tone], i) => {
      const cx = x0 + Math.round(1.3 * wave(t, 24, i * 0.9)), cy = y0 + Math.round(0.6 * wave(t, 24, i * 1.7));
      const ramp = LEAF[tone], shade = ball(cx, cy, rx + 2, ry + 2, ramp);
      part(() => {
        oval(cx, cy, rx - 2, ry - 2, shade);
        const n = Math.round((rx + ry) * 0.55);
        for (let k = 0; k < n; k++) {
          const a = k * TAU / n + i;
          const ex = cx + Math.cos(a) * (rx - 2), ey = cy + Math.sin(a) * (ry - 2);
          oval(ex, ey, 2.6, 2.6, shade);
          px(cx + Math.cos(a + 0.12) * (rx + 1.2), cy + Math.sin(a + 0.12) * (ry + 1.2), shade);
        }
      }, "#0a2c20");
      for (let k = 1; k < 12; k++) {
        const r = Math.sqrt(k / 12), a = k * 2.39996 + i;
        const x = Math.round(cx + Math.cos(a) * r * (rx - 2)), y = Math.round(cy + Math.sin(a) * r * (ry - 2));
        const lit = (x - cx) / rx + (y - cy) / ry < 0.1;
        const col = lit ? ramp[ramp.length - 1] : ramp[0];
        px(x - 1, y - 1, col); px(x, y, col); px(x + 1, y, col);
        if (lit) px(x - 1, y, col);
      }
    });
    const berry = (x0, y0, ph) => {
      const x = x0 + Math.round(1.3 * wave(t, 24, ph)), y = y0;
      part(() => oval(x, y, 3, 3, ball(x, y, 3, 3, ["#780c24", "#b81428", "#e82830", "#ff5c4c", "#ffa890"])), "#3c0818");
      rect(x - 2, y - 2, 2, 2, "#ffffff");
      px(x + 1, y + 3, "#ff7868");
      line(x, y - 4, x + 2, y - 6, "#4a2a14");
    };
    berry(22, 38, 1.2);
    berry(49, 33, 3.3);
    berry(39, 52, 5.1);
    part(() => {
      for (const [x, k] of [[9, -1], [13, 0], [60, 0], [64, 1]]) {
        const tip = x + k * 3 + Math.round(wave(t, 24, x));
        poly([[x - 2, 65], [tip, 56 + Math.abs(k) * 2], [x + 2, 65]], k < 1 ? "#62bc46" : "#3c983c");
      }
    }, "#0a2c20");
  }
  function effects(t) {
    for (const [o, x0, y0] of [[0, 55, 12], [24, 14, 16]]) {
      const s = (t + o) % 48;
      if (s > 34) continue;
      const x = x0 + Math.sin(s * 0.28) * 4, y = y0 + s * 0.45 - 4;
      part(() => poly([[x - 2, y], [x, y - 2], [x + 3, y - 1], [x + 1, y + 1]], "#92da54"), "#185434");
    }
    twinkle(t, 12, 30, 17, "#e0ff90");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    solid(t);
    outline();
    effects(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_green_bush_16bit;
},
function(){
const nat_tree_stump_sprout_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  const memo = {};
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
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
  // 部品ごとに輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const e = typeof edge === "string" ? C(edge) : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体の外周を縁取る
  function outline() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        temp[i] = !main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N]) ? 1 : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function wave(t, period = 48, phase = 0) { return Math.sin(t / period * TAU + phase); }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function qbez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return p;
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  function spark(x, y, r, c = "#ffe45c") {
    if (r < 1) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }
  // 付け根 (bx,by) から先端 (tx,ty) へ伸びる葉。light 側と dark 側を塗り分ける
  function leaf(bx, by, tx, ty, w, light, dark, vein) {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const up = [], down = [], mid = [];
    for (let i = 0; i <= 10; i++) {
      const s = i / 10, h = Math.pow(Math.sin(Math.PI * Math.min(0.999, s * 0.92 + 0.04)), 0.85) * w * (i === 10 ? 0 : 1);
      const cx = bx + dx * s, cy = by + dy * s;
      up.push([cx + nx * h, cy + ny * h]);
      down.push([cx - nx * h, cy - ny * h]);
      mid.push([cx, cy]);
    }
    const upperFirst = ny < 0 || (ny === 0 && nx < 0);
    poly(up.concat(mid.slice().reverse()), upperFirst ? light : dark);
    poly(down.concat(mid.slice().reverse()), upperFirst ? dark : light);
    line(bx, by, bx + dx * 0.82, by + dy * 0.82, vein);
    for (let i = 3; i <= 7; i += 2) {
      const s = i / 10, cx = bx + dx * s, cy = by + dy * s, ex = dx / len, ey = dy / len;
      line(cx, cy, cx + (nx * 0.6 + ex * 0.6) * w * 0.7, cy + (ny * 0.6 + ey * 0.6) * w * 0.7, vein);
      line(cx, cy, cx + (-nx * 0.6 + ex * 0.6) * w * 0.7, cy + (-ny * 0.6 + ey * 0.6) * w * 0.7, vein);
    }
  }
  const BARK = ["#2c140e", "#4c2814", "#6c3c1c", "#8c5428", "#ac7038"];
  const NEW = ["#1c6a2c", "#34982e", "#64c834", "#a8ec48", "#e4ff94"];
  function solid(t) {
    const s = wave(t, 24), sw = Math.round(1.5 * wave(t));
    part(() => poly([[10, 38], [46, 38], [46, 55], [50, 60], [56, 65], [46, 63], [40, 66], [33, 62], [24, 66], [17, 62], [5, 65], [10, 57]], tube(8, 50, BARK)), "#1c0c10");
    for (const [x, y0, y1] of [[13, 42, 56], [18, 47, 60], [23, 45, 55], [29, 49, 62], [35, 47, 58], [40, 44, 59], [44, 47, 54]]) {
      line(x, y0, x - 1, y1, BARK[1]);
      line(x + 1, y0 + 1, x, y1 - 3, BARK[4]);
    }
    for (const [x, y] of [[9, 63], [25, 63], [41, 63]]) line(x, y, x + 5, y - 3, BARK[4]);
    part(() => oval(28, 37, 19, 9, BARK[3]), "#1c0c10");
    oval(28, 36, 16.5, 7.2, (x, y) => x + y * 1.6 < 80 ? "#f4cc88" : x + y * 1.6 < 100 ? "#e4b06c" : "#cc9450");
    for (const [k, c] of [[0.76, "#b87c40"], [0.52, "#b87c40"], [0.28, "#a86c34"]]) {
      const p = [];
      for (let i = 0; i <= 28; i++) {
        const a = i * TAU / 28;
        p.push([28 - (1 - k) * 2 + Math.cos(a) * 16.5 * k, 36 + Math.sin(a) * 7.2 * k + Math.sin(a * 3) * 0.4]);
      }
      path(p, c);
    }
    rect(25, 36, 2, 1, "#6c3c1c");
    path([[27, 37], [34, 39], [37, 38], [44, 40]], "#7c4820");
    part(() => {
      oval(12, 39, 4, 2.4, "#3c983c"); oval(16, 43, 3.4, 2, "#3c983c"); oval(11, 44, 2.4, 3, "#3c983c");
    }, "#14482a");
    px(10, 38, "#a8ec48"); px(13, 38, "#86d454"); px(15, 42, "#a8ec48");
    part(() => { rect(13, 58, 4, 6, "#f0e0c4"); rect(15, 58, 2, 6, "#c8b094"); }, "#3c1810");
    part(() => poly([[8, 59], [10, 54], [14, 52], [18, 54], [21, 59]], (x, y) => y < 55 ? "#ff6c4c" : x < 15 ? "#e83428" : "#b41c24"), "#3c0810");
    rect(11, 55, 2, 2, "#ffffff"); px(17, 56, "#ffffff"); px(15, 58, "#ffffff");

    const tip = [54 + sw, 30 - s];
    const stem = qbez([43, 55], [60, 52], tip);
    part(() => { path(stem, NEW[2], 3); }, "#0e3018");
    path(stem.map((p) => [p[0] - 1, p[1]]), NEW[3]);
    part(() => { leaf(tip[0], tip[1] + 1, 38 + sw, 19 - 3 * s, 7.4, NEW[3], NEW[2], NEW[4]); }, "#0e3018");
    part(() => { leaf(tip[0], tip[1] + 1, 66 + sw * 0.5, 14 - 3 * s, 7.4, NEW[3], NEW[1], NEW[4]); }, "#0e3018");
    part(() => oval(tip[0], tip[1], 2, 2.4, ball(tip[0], tip[1], 2, 2.4, NEW)), "#0e3018");
    part(() => { leaf(52, 50, 63 + sw * 0.5, 45 + s, 3.4, NEW[3], NEW[2], NEW[4]); }, "#0e3018");
    part(() => { path([[57, 65], [55, 59]], NEW[2], 2); path([[59, 65], [61, 58]], NEW[3], 2); path([[63, 65], [66, 61]], NEW[2], 2); }, "#0e3018");
  }
  function effects(t) {
    twinkle(t, 2, 36, 11, "#d4ff68");
    twinkle(t, 18, 62, 26, "#d4ff68");
    twinkle(t, 32, 52, 8, "#d4ff68");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    solid(t);
    outline();
    effects(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_tree_stump_sprout_16bit;
},
function(){
const nat_red_maple_leaf_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  const memo = {};
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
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
  // 部品ごとに輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const e = typeof edge === "string" ? C(edge) : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体の外周を縁取る
  function outline() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        temp[i] = !main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N]) ? 1 : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function wave(t, period = 48, phase = 0) { return Math.sin(t / period * TAU + phase); }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function qbez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return p;
  }
  function spark(x, y, r, c = "#ffe45c") {
    if (r < 1) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }
  const LOBES = [[-136, 17], [-93, 25], [-47, 28], [0, 31], [47, 28], [93, 25], [136, 17]];
  function solid(t) {
    const th = 0.17 * wave(t), flip = 1 - 0.14 * Math.max(0, wave(t, 24, -0.6));
    const cs = Math.cos(th), sn = Math.sin(th);
    const M = (x, y) => {
      const u = (x - 36) * (y < 52 ? flip : 1), v = y - 66;
      return [36 + u * cs - v * sn, 66 + u * sn + v * cs];
    };
    const O = [36, 40];
    const polar = (deg, r) => {
      const a = deg * Math.PI / 180;
      return [O[0] + Math.sin(a) * r, O[1] - Math.cos(a) * r];
    };
    const shapes = LOBES.map(([deg, len]) => {
      const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx;
      const at = (f, w) => [O[0] + dx * len * f + nx * len * w, O[1] + dy * len * f + ny * len * w];
      const side = (g) => [at(0.06, g * 0.13), at(0.36, g * 0.17), at(0.44, g * 0.235), at(0.52, g * 0.14), at(0.64, g * 0.17), at(0.72, g * 0.08), at(0.84, g * 0.07)];
      return { left: side(-1), right: side(1), tip: at(1.04, 0), at };
    });
    const stem = qbez([36, 41], [34, 55], [38, 66]).map((p) => M(p[0], p[1]));
    part(() => { path(stem, "#a81c20", 2); }, "#3c0814");
    part(() => {
      for (const s of shapes) {
        poly(s.left.concat([s.tip], s.right.slice().reverse()).map((p) => M(p[0], p[1])), "#e82420");
      }
      poly([polar(-136, 8), polar(-93, 11), polar(-47, 12), polar(0, 12), polar(47, 12), polar(93, 11), polar(136, 8), polar(180, 3)].map((p) => M(p[0], p[1])), "#e82420");
    }, "#4c0814");
    shapes.forEach((s, i) => {
      const light = i < 4 ? "#ff4a28" : "#e82420", dark = i < 3 ? "#d81c1c" : "#b4101c";
      poly([O, ...s.left, s.tip].map((p) => M(p[0], p[1])), light);
      poly([O, ...s.right, s.tip].map((p) => M(p[0], p[1])), dark);
    });
    shapes.forEach((s, i) => {
      path([M(...O), M(...s.at(0.86, 0))], "#ffa468");
      for (const f of [0.34, 0.56]) {
        path([M(...s.at(f, 0)), M(...s.at(f + 0.14, -0.1))], i < 4 ? "#ff8450" : "#ee5438");
        path([M(...s.at(f, 0)), M(...s.at(f + 0.14, 0.1))], "#e84430");
      }
      const q = M(...s.at(0.95, 0));
      px(q[0], q[1], "#ff8c38");
    });
    rect(...M(35, 39), 2, 2, "#ffa468");
    for (const [x, y] of [[29, 30], [31, 28], [26, 41], [33, 20]]) {
      const q = M(x, y);
      px(q[0], q[1], "#ffb488"); px(q[0] + 1, q[1], "#ff7c50");
    }
  }
  function effects(t) {
    twinkle(t, 8, 16, 17, "#ffb050");
    twinkle(t, 30, 58, 51, "#ffb050");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    solid(t);
    outline();
    effects(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_red_maple_leaf_16bit;
},
function(){
const nat_ginkgo_leaf_gold_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  const memo = {};
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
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
  // 部品ごとに輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const e = typeof edge === "string" ? C(edge) : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体の外周を縁取る
  function outline() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        temp[i] = !main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N]) ? 1 : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function wave(t, period = 48, phase = 0) { return Math.sin(t / period * TAU + phase); }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function qbez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return p;
  }
  function spark(x, y, r, c = "#ffe45c") {
    if (r < 1) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }
  const GOLD = ["#a85c04", "#d08808", "#eca810", "#ffc81c", "#ffe038", "#fff480"];
  function fan(bx, by, dir, h, R, t, sweep) {
    const at = (a, r) => [bx + Math.cos(a) * r, by + Math.sin(a) * r];
    const pts = [[bx, by], at(dir - h * 0.72, R * 0.48)];
    for (let i = 0; i <= 24; i++) {
      const a = dir - h + 2 * h * i / 24;
      let r = R * (1 - 0.055 * Math.abs(Math.sin(i * 1.15)));
      if (i === 12) r -= 10;
      else if (i === 11 || i === 13) r -= 5;
      else if (i === 10 || i === 14) r -= 1.5;
      pts.push(at(a, r));
    }
    pts.push(at(dir + h * 0.72, R * 0.48));
    part(() => poly(pts, (x, y) => {
      const u = Math.hypot(x - bx, y - by) / R;
      let i = u < 0.28 ? 1 : u < 0.5 ? 2 : u < 0.76 ? 3 : 4;
      const a = Math.atan2(y - by, x - bx);
      if (Math.atan2(Math.sin(a - dir), Math.cos(a - dir)) < -h * 0.2) i++;
      const d = x + y - sweep;
      if (d >= 0 && d < 4) i = 5;
      return GOLD[Math.min(5, i)];
    }), "#6a3400");
    for (let k = -4; k <= 4; k++) {
      const a = dir + k * h / 4.6, end = R * (k === 0 ? 0.55 : 0.86);
      path([at(dir + k * h / 14, R * 0.16), at(a - k * h * 0.012, end)], k < 0 ? "#e09c0c" : "#c88008");
    }
    for (let k = -3; k <= 3; k += 2) path([at(dir + k * h / 5, R * 0.7), at(dir + k * h / 4.4, R * 0.92)], "#fff480");
  }
  function solid(t) {
    const a = 0.085 * wave(t), b = 0.1 * wave(t, 48, 1.3);
    const J = [37, 65];
    const turn = (p, th) => {
      const u = p[0] - J[0], v = p[1] - J[1], c = Math.cos(th), s = Math.sin(th);
      return [J[0] + u * c - v * s, J[1] + u * s + v * c];
    };
    const A = turn([32, 41], a), B = turn([41, 49], b);
    const sweep = -10 + ((t * 4) % 192);
    const stemA = qbez(J, turn([31, 54], a), A), stemB = qbez(J, turn([38, 55], b), B);
    part(() => { path(stemB, "#b88410", 2); }, "#5a2c00");
    fan(B[0], B[1], -0.86 + b, 0.82, 23.5, t, sweep);
    part(() => { path(stemA, "#d8a418", 2); }, "#5a2c00");
    fan(A[0], A[1], -1.96 + a, 0.9, 25, t, sweep);
    path(stemA.slice(0, 11), "#ffd848");
    part(() => oval(J[0], J[1], 2, 1.6, "#b07c14"), "#5a2c00");
  }
  function effects(t) {
    twinkle(t, 4, 14, 14, "#ffd428");
    twinkle(t, 18, 62, 22, "#ffd428");
    twinkle(t, 32, 52, 57, "#ffd428");
    twinkle(t, 40, 38, 9, "#ffd428");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    solid(t);
    outline();
    effects(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_ginkgo_leaf_gold_16bit;
},
function(){
const nat_white_cloud_sun_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  const memo = {};
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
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
  // 部品ごとに輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const e = typeof edge === "string" ? C(edge) : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体の外周を縁取る
  function outline() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        temp[i] = !main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N]) ? 1 : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function wave(t, period = 48, phase = 0) { return Math.sin(t / period * TAU + phase); }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function spark(x, y, r, c = "#ffe45c") {
    if (r < 1) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }
  const SUN = ["#f07408", "#ff9410", "#ffb418", "#ffd024", "#ffe858"];
  const PUFF = ["#a8b2dc", "#c4d0f0", "#dfe7fc", "#f6f9ff", "#ffffff"];
  function solid(t) {
    const sx = 43, sy = 27;
    const spin = (t / 48) * TAU / 5;
    for (let k = 0; k < 10; k++) {
      const a = spin + k * TAU / 10 - Math.PI / 2, long = k % 2 === 0;
      const r1 = long ? 24 : 21;
      const p = (r, o) => [sx + Math.cos(a + o) * r, sy + Math.sin(a + o) * r];
      part(() => poly([p(16.5, -0.17), p(r1, -0.02), p(r1, 0.02), p(16.5, 0.17)], long ? "#ffc01c" : "#ff9a14"), "#a8440c");
      line(...p(17, -0.06), ...p(r1 - 2, -0.01), long ? "#ffe868" : "#ffc838");
    }
    part(() => oval(sx, sy, 14.5, 14.5, ball(sx, sy, 14.5, 14.5, SUN)), "#a8440c");
    oval(sx - 6, sy - 8, 3, 2, "#fff8a8");
    const blink = t >= 30 && t < 33;
    for (const ex of [sx - 4, sx + 6]) {
      if (blink) { rect(ex - 1, sy - 2, 4, 1, "#5a240c"); continue; }
      rect(ex, sy - 5, 2, 5, "#4a1c0c"); rect(ex - 1, sy - 4, 4, 3, "#4a1c0c");
      rect(ex, sy - 4, 1, 2, "#ffffff");
    }
    oval(sx - 8, sy + 2, 2.6, 1.6, "#ff6850"); oval(sx + 10, sy + 2, 2.6, 1.6, "#ff6850");
    px(sx - 9, sy + 1, "#ffb090"); px(sx + 9, sy + 1, "#ffb090");
    poly([[sx - 2, sy + 2], [sx + 4, sy + 2], [sx + 3, sy + 5], [sx + 1, sy + 6], [sx - 1, sy + 5]], "#7a2010");
    rect(sx, sy + 5, 3, 1, "#ff7868");
    const c = Math.round(2.2 * wave(t));
    part(() => {
      const puff = (x, y, r) => oval(x + c, y, r, r, ball(x + c + 1, y + 2, r * 1.5, r * 1.5, PUFF));
      puff(53, 53, 9);
      puff(17, 51, 10);
      puff(44, 49, 11);
      puff(29, 44, 13);
      puff(22, 57, 8);
      puff(47, 57, 8);
      puff(35, 55, 10);
    }, "#3c3c70");
    for (const [x, y, r, a0, a1] of [[29, 44, 11, 3.5, 5.1], [17, 51, 8, 2.9, 4.4], [44, 49, 9, 4.2, 5.6], [35, 55, 8, 3.8, 5.2]]) {
      const p = [];
      for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; p.push([x + c + Math.cos(a) * r, y + Math.sin(a) * r]); }
      path(p, "#ffffff");
    }
    for (const [x0, x1, y] of [[12, 22, 59], [25, 43, 63], [47, 55, 59]]) rect(x0 + c, y, x1 - x0, 1, "#a8b2dc");
  }
  function effects(t) {
    twinkle(t, 5, 13, 17);
    twinkle(t, 22, 10, 31);
    twinkle(t, 38, 65, 52);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    solid(t);
    outline();
    effects(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return nat_white_cloud_sun_16bit;
},
function(){
const terr_mountain_green_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  const memo = {};
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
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
  // 部品ごとに輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const e = typeof edge === "string" ? C(edge) : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体の外周を縁取る
  function outline() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        temp[i] = !main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N]) ? 1 : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function wave(t, period = 48, phase = 0) { return Math.sin(t / period * TAU + phase); }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  function spark(x, y, r, c = "#ffe45c") {
    if (r < 1) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }
  const PINE = ["#0c3428", "#145438", "#227444", "#3c9850", "#74c460"];
  function cloud(x, y) {
    part(() => {
      for (const [dx, dy, r] of [[-7, 2, 4], [6, 2, 4.4], [0, -1, 6]]) {
        oval(x + dx, y + dy, r, r, ball(x + dx + 1, y + dy + 1, r * 1.4, r * 1.4, ["#b4c4ec", "#d4e0fa", "#f0f5ff", "#ffffff"]));
      }
      rect(x - 7, y + 3, 14, 4, "#f0f5ff");
      rect(x - 7, y + 6, 14, 1, "#b4c4ec");
    }, "#4c5c98");
  }
  function ridge(peakX, peakY, y) {
    return peakX + (y - peakY) * 0.16 + Math.round(Math.sin(y * 0.55) * 1.8);
  }
  function mountain(pts, peakX, peakY, ramp) {
    part(() => poly(pts, (x, y) => {
      const r = ridge(peakX, peakY, y), h = y - peakY;
      const tex = (x * 5 + y * 11) % 17;
      let i;
      if (x < r) i = h < 9 ? 4 : h < 24 ? 3 : 2;
      else i = x < r + 3 ? 0 : h < 16 ? 2 : 1;
      if (tex === 0) i++;
      else if (tex === 8) i--;
      return ramp[Math.max(0, Math.min(4, i))];
    }), "#0a2c24");
    for (const [dx, dy, len] of [[-8, 15, 5], [-3, 22, 6], [6, 13, 5], [-12, 27, 4], [9, 25, 6]]) {
      const x = peakX + dx, y = peakY + dy, side = dx < 0;
      line(x, y, x + (side ? -len * 0.6 : len * 0.6), y + len, side ? ramp[2] : ramp[0]);
      line(x - 1, y, x - 1 + (side ? -len * 0.6 : len * 0.6), y + len, side ? ramp[4] : ramp[2]);
    }
  }
  function pine(x, base, h) {
    part(() => {
      rect(x - 1, base - 2, 2, 3, "#6a3c1c");
      for (let i = 2; i >= 0; i--) {
        const top = base - h + i * h * 0.24, bot = top + h * 0.44, w = h * (0.17 + i * 0.07);
        poly([[x, top], [x + w, bot], [x - w, bot]], (px0, py0) => px0 < x ? (py0 > bot - 2 ? PINE[3] : PINE[2]) : (py0 > bot - 2 ? PINE[1] : PINE[0]));
        line(x - 1, top + 2, x - w * 0.6, bot - 2, PINE[4]);
      }
    }, "#06201c");
  }
  function solid(t) {
    const d = Math.round(2 * wave(t));
    cloud(18 + d, 17);
    cloud(54 - d, 11);
    mountain([[22, 58], [31, 37], [38, 23], [43, 16], [46, 15], [50, 16], [55, 24], [61, 37], [67, 53], [66, 58]], 46, 15, ["#14503c", "#1e6a44", "#2e884a", "#48a84c", "#8cd060"]);
    mountain([[5, 59], [12, 44], [18, 31], [22, 26], [25, 25], [29, 26], [33, 32], [41, 45], [50, 60], [8, 62]], 25, 25, ["#1c5c34", "#2c7c3c", "#46a040", "#6cc048", "#b4e468"]);
    part(() => oval(36, 60, 30, 5.6, (x, y) => y < 58 ? "#a4d854" : y < 61 ? "#78bc44" : y < 63 ? "#b88448" : "#8c5c30"), "#0a2c24");
    path([[40, 55], [37, 57], [33, 58], [31, 60], [33, 62], [30, 65]], "#f0d490", 2);
    for (const [x, y] of [[20, 60], [24, 63], [43, 59], [50, 63], [38, 63]]) { px(x, y, "#d8f478"); px(x + 1, y - 1, "#d8f478"); }
    px(22, 62, "#ffffff"); px(46, 61, "#ffe45c"); px(26, 59, "#ff8ca0");
    pine(53, 59, 15);
    pine(62, 61, 12);
    pine(46, 62, 10);
    pine(10, 62, 13);
    pine(17, 63, 10);
  }
  function effects(t) {
    const flap = t % 12 < 6 ? 1 : -1;
    for (const [x0, y0] of [[31, 13], [38, 8]]) {
      const x = x0 + Math.round(3 * wave(t, 48, 1.5)), y = y0 + Math.round(wave(t, 24, x0));
      line(x - 3, y - flap, x, y, "#251728");
      line(x, y, x + 3, y - flap, "#251728");
    }
    twinkle(t, 14, 24, 28, "#e4ff94");
    twinkle(t, 32, 45, 18, "#e4ff94");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    solid(t);
    outline();
    effects(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_mountain_green_16bit;
},
function(){
const terr_snowy_forest_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  const memo = {};
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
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
  // 部品ごとに輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const e = typeof edge === "string" ? C(edge) : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体の外周を縁取る
  function outline() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        temp[i] = !main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N]) ? 1 : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function wave(t, period = 48, phase = 0) { return Math.sin(t / period * TAU + phase); }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function spark(x, y, r, c = "#ffe45c") {
    if (r < 1) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }
  const FIR = ["#0c3438", "#125048", "#1c6c58", "#2c8c68"];
  const SNOW = ["#94acdc", "#c4d6f6", "#e8f0ff", "#ffffff"];
  function fir(cx, tip, base, half) {
    const H = base - tip;
    part(() => rect(cx - 2, base - 5, 5, 8, (x) => x < cx ? "#8c5830" : "#5a341c"));
    for (let i = 3; i >= 0; i--) {
      const top = tip + i * H * 0.205, bot = top + H * (0.31 + i * 0.012), w = half * (0.44 + 0.187 * i), h = bot - top;
      part(() => poly([[cx, top], [cx + w * 0.5, top + h * 0.55], [cx + w, bot], [cx + w * 0.6, bot - 2], [cx + w * 0.34, bot + 1], [cx, bot - 1], [cx - w * 0.34, bot + 1], [cx - w * 0.6, bot - 2], [cx - w, bot], [cx - w * 0.5, top + h * 0.55]], (x, y) => {
        if (x < cx - w * 0.3) return y > bot - 2 ? FIR[2] : FIR[3];
        if (x < cx + w * 0.2) return y > bot - 2 ? FIR[1] : FIR[2];
        return y > bot - 2 ? FIR[0] : FIR[1];
      }), "#08202c");
      const snow = [[cx, top], [cx + w * 0.42, top + h * 0.46], [cx + w * 0.72, top + h * 0.78], [cx + w * 0.44, top + h * 0.6], [cx + w * 0.22, top + h * 0.84], [cx - w * 0.04, top + h * 0.56], [cx - w * 0.3, top + h * 0.82], [cx - w * 0.48, top + h * 0.6], [cx - w * 0.78, top + h * 0.78], [cx - w * 0.44, top + h * 0.44]];
      poly(snow, (x, y) => x > cx + w * 0.22 ? SNOW[1] : x > cx - w * 0.06 ? SNOW[2] : SNOW[3]);
      for (let k = 4; k < snow.length; k++) line(snow[k - 1][0], snow[k - 1][1], snow[k][0], snow[k][1], SNOW[0]);
      for (const sg of [-1, 1]) {
        oval(cx + sg * (w - 1), bot - 1, 1.6, 1.2, sg < 0 ? SNOW[3] : SNOW[1]);
      }
    }
    poly([[cx, tip - 3], [cx + 2, tip + 2], [cx - 2, tip + 2]], SNOW[3]);
  }
  function mound(x, y, rx, ry) {
    part(() => oval(x, y, rx, ry, (px0, py0) => {
      const v = (py0 - y) / ry + (px0 - x) / rx * 0.35;
      return v < -0.25 ? SNOW[3] : v < 0.3 ? SNOW[2] : v < 0.7 ? SNOW[1] : SNOW[0];
    }), "#3c5488");
  }
  function solid(t) {
    mound(36, 58, 30, 8);
    fir(17, 19, 55, 11.5);
    fir(55, 16, 55, 11.5);
    fir(36, 6, 58, 16);
    mound(15, 61, 10, 4);
    mound(56, 61, 10, 4);
    mound(36, 63, 17, 3.6);
    for (const [x, y] of [[26, 61], [29, 64], [32, 62], [35, 65]]) rect(x, y, 2, 1, SNOW[0]);
  }
  function effects(t) {
    const flakes = [[8, 0], [15, 26], [23, 10], [29, 38], [44, 4], [51, 30], [59, 18], [65, 42], [11, 40], [62, 2], [47, 22], [26, 30]];
    flakes.forEach(([x0, o], i) => {
      const y = 4 + ((t + o) % 48);
      const x = x0 + Math.round(1.6 * wave(t, 24, o));
      part(() => {
        px(x, y, "#ffffff");
        if (i % 3 === 0) { px(x - 1, y, "#ffffff"); px(x + 1, y, "#ffffff"); px(x, y - 1, "#ffffff"); px(x, y + 1, "#ffffff"); }
        else px(x + 1, y, "#e8f0ff");
      }, "#5c7cc0");
    });
    twinkle(t, 4, 30, 24, "#8cd8ff");
    twinkle(t, 16, 63, 40, "#8cd8ff");
    twinkle(t, 28, 10, 44, "#8cd8ff");
    twinkle(t, 38, 45, 45, "#8cd8ff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    solid(t);
    outline();
    effects(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_snowy_forest_16bit;
},
function(){
const terr_swamp_marsh_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  const memo = {};
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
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
  // 部品ごとに輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const e = typeof edge === "string" ? C(edge) : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体の外周を縁取る
  function outline() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        temp[i] = !main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N]) ? 1 : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function wave(t, period = 48, phase = 0) { return Math.sin(t / period * TAU + phase); }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function qbez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return p;
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z));
    };
  }
  const VEN = ["#2c0c48", "#441464", "#602080", "#80309c", "#a448b8"];
  const STONE = ["#2c2438", "#463a54", "#665874", "#8c7c98"];
  function blob(cx, cy, rx, ry, jit) {
    const p = [];
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24, k = 1 + jit * Math.sin(i * 2.7) + jit * 0.6 * Math.cos(i * 4.3);
      p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    return p;
  }
  function rock(x, y, rx, ry) {
    part(() => oval(x, y, rx, ry, ball(x, y, rx, ry, STONE)), "#180c20");
  }
  function tuft(x, y, t, ph, h) {
    part(() => {
      for (const [dx, tx, k] of [[-2, -6, 0.75], [0, -2, 1], [1, 3, 0.9], [3, 7, 0.65]]) {
        const sway = Math.round(1.2 * wave(t, 24, ph + dx));
        path(qbez([x + dx, y], [x + dx, y - h * k * 0.7], [x + tx + sway, y - h * k]), dx < 1 ? "#d8b464" : "#a47c3c");
      }
      rect(x - 2, y - 1, 6, 2, "#80602c");
    }, "#2c1c14");
  }
  function solid(t) {
    part(() => {
      path([[15, 42], [15, 30], [12, 22], [13, 14]], "#5c4450", 5);
      path([[15, 31], [21, 25], [22, 18]], "#5c4450", 3);
      path([[13, 23], [9, 19], [8, 14]], "#5c4450", 2);
      path([[21, 24], [26, 22]], "#5c4450", 2);
    }, "#180c20");
    path([[13, 40], [13, 30], [11, 22], [12, 16]], "#8c6c70");
    rect(13, 34, 2, 2, "#2c1c28");
    tuft(28, 35, t, 0.5, 13);
    tuft(53, 38, t, 2.1, 16);
    part(() => poly(blob(36, 49, 27.5, 16, 0.045), (x, y) => y < 47 ? "#6c5068" : y < 58 ? "#543c54" : "#3c2a40"), "#180c20");
    part(() => poly(blob(36, 48, 22.5, 11.5, 0.05), (x, y) => {
      const dx = x - 36, dy = (y - 48) * 2;
      const r = Math.hypot(dx, dy);
      let i = y < 42 ? 0 : y < 46 ? 1 : y < 52 ? 2 : 3;
      const ring = ((r - t * 0.5) % 8 + 8) % 8;
      if (ring < 1.2 && y > 40) i = Math.min(4, i + 2);
      else if (ring < 2.4) i = Math.min(4, i + 1);
      return VEN[i];
    }), "#200834");
    for (const [x, y] of [[20, 45], [46, 54], [38, 40]]) { const s = Math.round(wave(t, 24, x)); line(x + s, y, x + 5 + s, y, "#d880e8"); }
    rock(13, 53, 5, 3.6);
    rock(58, 43, 4.4, 3.4);
    rock(20, 61, 4.4, 3);
    rock(48, 63, 5.4, 3);
    rock(27, 37, 3, 2);
    part(() => { oval(60, 55, 5, 4.4, ball(60, 55, 5, 4.4, ["#a89c90", "#d4c8b4", "#f4ecd8", "#ffffff"])); rect(57, 58, 6, 3, "#d4c8b4"); }, "#180c20");
    rect(57, 55, 2, 2, "#2c1438"); rect(61, 55, 2, 2, "#2c1438"); px(60, 58, "#2c1438");
    px(58, 60, "#6c5c58"); px(60, 60, "#6c5c58"); px(62, 60, "#6c5c58");
    tuft(14, 47, t, 1.3, 14);
    tuft(34, 64, t, 3.6, 9);
    tuft(56, 50, t, 4.8, 12);
    const bubbles = [[27, 47, 4.6, 0, 24], [43, 44, 3.8, 9, 24], [47, 52, 4.2, 17, 24], [33, 54, 3, 5, 16], [19, 51, 2.4, 12, 16], [38, 49, 2.2, 2, 12]];
    for (const [x, y, R, o, P] of bubbles) {
      const s = ((t + o) % P) / P;
      if (s < 0.75) {
        const r = 1.2 + R * Math.sin(s / 0.75 * Math.PI / 2), by = y - r * 0.5;
        oval(x, y + 1, r + 1.6, 1.4, VEN[4]);
        part(() => oval(x, by, r, r, ball(x, by, r, r, ["#4c7c14", "#6ca818", "#98d820", "#c4f43c", "#ecff8c"])), "#1c3408");
        if (r > 2.4) { px(x - r * 0.4, by - r * 0.4, "#ffffff"); px(x - r * 0.4 + 1, by - r * 0.4, "#ffffff"); }
      } else {
        const k = (s - 0.75) / 0.25, q = R * (0.8 + k * 0.7), by = y - R * 0.5;
        for (let i = 0; i < 7; i++) {
          const a = i * TAU / 7 - 1.2;
          const ex = x + Math.cos(a) * q, ey = by + Math.sin(a) * q * 0.8;
          px(ex, ey, "#d8ff50"); px(ex + 1, ey, "#98d820");
        }
      }
    }
  }
  function effects(t) {
    for (const [x0, y0, w, o] of [[22, 32, 8, 0], [44, 27, 10, 2.2], [38, 36, 6, 4.1]]) {
      const x = x0 + Math.round(7 * wave(t, 48, o)), y = y0 + Math.round(1.5 * wave(t, 24, o));
      for (let j = -2; j <= 2; j++) {
        const half = Math.round(w * Math.sqrt(1 - j * j / 7));
        for (let i = -half; i <= half; i++) {
          const xx = x + i + Math.round(Math.sin(j + i * 0.3) * 1.5), yy = y + j;
          if ((xx + yy) % 2 === 0) px(xx, yy, j < 0 ? "#d8a0f4" : "#a468d0");
        }
      }
    }
    for (const [x, o] of [[30, 0], [41, 16], [52, 32]]) {
      const s = (t + o) % 48, y = 40 - s * 0.55;
      if (s < 38) {
        part(() => { px(x + Math.sin(s * 0.3) * 2, y, "#d8ff50"); if (s < 20) px(x + Math.sin(s * 0.3) * 2 + 1, y, "#98d820"); }, "#2c4c10");
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    solid(t);
    outline();
    effects(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_swamp_marsh_16bit;
},
function(){
const terr_beach_umbrella_16bit = (() => {
  const N = 76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const TAU = Math.PI * 2;
  const memo = {};
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (typeof c === "function") c = c(x, y);
    x += 2; y += 2;
    if (!c || x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    cur[y * N + x] = typeof c === "string" ? C(c) : c;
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
  // 部品ごとに輪郭を付けてから重ねる
  function part(draw, edge = K) {
    const e = typeof edge === "string" ? C(edge) : edge;
    cur = temp; bx0 = by0 = N; bx1 = by1 = -1;
    draw();
    cur = main;
    if (bx1 < 0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // 全体の外周を縁取る
  function outline() {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        temp[i] = !main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N]) ? 1 : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function wave(t, period = 48, phase = 0) { return Math.sin(t / period * TAU + phase); }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function qbez(a, b, c, n = 12) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const s = i / n, r = 1 - s;
      p.push([r * r * a[0] + 2 * r * s * b[0] + s * s * c[0], r * r * a[1] + 2 * r * s * b[1] + s * s * c[1]]);
    }
    return p;
  }
  function spark(x, y, r, c = "#ffe45c") {
    if (r < 1) return;
    px(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "#ffffff";
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  function twinkle(t, at, x, y, c) {
    const d = (t - at + 48) % 48;
    if (d < 8) spark(x, y, [1, 2, 3, 3, 3, 2, 2, 1][d], c);
  }
  const SEA = ["#1458b4", "#1c78d0", "#28a0e4", "#54c8f0", "#a8ecfc"];
  const SAND = ["#b87c40", "#d8a45c", "#f0c878", "#fce09c", "#fff0c4"];
  function solid(t) {
    part(() => oval(36, 55, 30, 11, (x, y) => y < 60 ? SAND[1] : SAND[0]), "#4c2c14");
    const tide = 2.4 * wave(t);
    const shore = (x) => 53.5 - (x - 36) * 0.16 + Math.sin(x * 0.24 + 0.6) * 2 + tide;
    part(() => oval(36, 52, 30, 11, (x, y) => {
      const w = Math.round(shore(x)), d = y - w;
      if (d < -8) return SEA[0];
      if (d < -5) return SEA[1];
      if (d < -2) return SEA[2];
      if (d < 0) return SEA[3];
      if (d < 2) return "#ffffff";
      if (y < 53.5 - (x - 36) * 0.16 + Math.sin(x * 0.24 + 0.6) * 2 + 4.6) return SAND[1];
      if ((x * 7 + y * 5) % 19 === 0) return SAND[1];
      return (x + y * 3) % 23 === 0 ? SAND[4] : SAND[3];
    }), "#4c2c14");
    for (const [x, y, o] of [[14, 49, 0], [25, 45, 2], [50, 43, 4], [12, 55, 1]]) {
      const s = Math.round(2 * wave(t, 24, o));
      if (y < shore(x) - 3) { line(x + s, y, x + 4 + s, y, SEA[4]); px(x + 5 + s, y + 1, SEA[4]); }
    }
    oval(30, 58, 11, 2.6, SAND[1]);
    part(() => poly([[16, 58], [28, 55], [34, 59], [22, 62]], (x, y) => (Math.floor((x - y * 1.5 + 100) / 3)) % 2 ? "#ffffff" : "#2c8ce0"), "#123c74");
    part(() => {
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - Math.PI / 2;
        line(54, 59, 54 + Math.cos(a) * 4.4, 59 + Math.sin(a) * 3.8, "#ff8428", 2);
      }
      oval(54.5, 59.5, 1.6, 1.4, "#ff9c38");
    }, "#6c2408");
    px(54, 59, "#ffd488"); px(54, 56, "#ffd488"); px(52, 61, "#ffd488"); px(57, 61, "#ffd488");
    part(() => poly([[42, 63], [44, 60], [47, 59], [50, 60], [51, 63]], "#ffb0b8"), "#8c3c50");
    line(47, 60, 44, 63, "#e06c84"); line(47, 60, 47, 63, "#e06c84"); line(47, 60, 49, 63, "#e06c84");

    const s = wave(t, 48, 0.6), ax = 35 + Math.round(2 * s), tilt = 0.07 * s;
    part(() => line(43, 58, ax, 20, "#e8ecf8", 2), "#3c3854");
    line(44, 58, ax + 1, 22, "#9c9cbc");
    oval(43, 59, 3.4, 1.4, SAND[0]);
    const R = (x, y) => [ax + (x * Math.cos(tilt) - y * Math.sin(tilt)), 22 + (x * Math.sin(tilt) + y * Math.cos(tilt))];
    const dome = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI + i * Math.PI / 16;
      dome.push(R(Math.cos(a) * 25, Math.sin(a) * 16 + 7));
    }
    for (let k = 5; k >= 0; k--) {
      const x0 = -25 + (k + 1) * 50 / 6, x1 = -25 + k * 50 / 6;
      dome.push(R(x0, 7));
      dome.push(R((x0 + x1) / 2, 11.5));
      dome.push(R(x1, 7));
    }
    part(() => poly(dome, (x, y) => {
      const dx = x - ax, dy = y - 22;
      const lx = dx * Math.cos(tilt) + dy * Math.sin(tilt), ly = -dx * Math.sin(tilt) + dy * Math.cos(tilt);
      const v = Math.max(-1, Math.min(0, (ly - 7) / 16));
      const half = Math.max(2.5, 25 * Math.sqrt(1 - v * v));
      const u = Math.max(-0.999, Math.min(0.999, lx / half));
      const red = Math.floor((u + 1) * 3) % 2 === 0;
      const shade = u > 0.55 || ly > 8 ? 0 : u < -0.15 && ly < 2 ? 2 : 1;
      return red ? ["#a81428", "#e4242c", "#ff5c48"][shade] : ["#c0c4e4", "#eef0fc", "#ffffff"][shade];
    }), "#4c0c1c");
    for (let k = 1; k < 6; k++) {
      const x = -25 + k * 50 / 6;
      path(qbez(R(0, -9), R(x * 0.82, -6), R(x, 7)), "#8c2440");
    }
    path([R(-18, -2), R(-14, -5), R(-9, -7)], "#ffffff");
    part(() => oval(...R(0, -10), 2, 2, "#ffd448"), "#6c3c08");
  }
  function effects(t) {
    twinkle(t, 6, 11, 47, "#a8ecfc");
    twinkle(t, 22, 63, 46, "#a8ecfc");
    twinkle(t, 36, 12, 14, "#ffe45c");
    const g = Math.round(2 * wave(t, 24));
    for (const [x, y] of [[60, 10], [66, 20]]) {
      line(x - 3 + g, y - 1, x + g, y + 1, "#5c6c9c");
      line(x + g, y + 1, x + 3 + g, y - 1, "#5c6c9c");
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    solid(t);
    outline();
    effects(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return terr_beach_umbrella_16bit;
}
]);
