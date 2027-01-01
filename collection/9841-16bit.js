window.pixelBatch("9841-16bit",[
function(){
const veh_excavator_yellow_16bit = (() => {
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
  function tube(x0, x1, ramp) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 1 + 0.4) * 1.15)));
  }
  const YEL = ["#9a5a10", "#cf8612", "#f2b01c", "#ffd436", "#fff08c"];
  const IRON = ["#17121f", "#2b2536", "#443e55", "#696480", "#a4a0bc"];
  const GLASS = ["#234a78", "#3d82b8", "#78c4ec", "#d4f4ff"];
  function arm(t) {
    const lift = wave(t);
    const a1 = -0.82 - 0.2 * lift, a2 = 1.22 - 0.22 * lift;
    const P = [35, 43];
    const M = [P[0] + Math.cos(a1 - 0.2) * 13, P[1] + Math.sin(a1 - 0.2) * 13];
    const E = [P[0] + Math.cos(a1) * 23, P[1] + Math.sin(a1) * 23];
    const W = [E[0] + Math.cos(a2) * 19, E[1] + Math.sin(a2) * 19];
    return { lift, P, M, E, W };
  }
  function tracks(t) {
    part(() => {
      oval(11, 58, 6, 6, IRON[1]); oval(40, 58, 6, 6, IRON[1]);
      rect(11, 52, 30, 13, IRON[1]);
    });
    for (let x = 9; x <= 42; x++) {
      if ((x + t) % 4 < 2) { px(x, 52, IRON[3]); px(x, 53, IRON[2]); }
      if ((x - t + 48) % 4 < 2) { px(x, 64, IRON[3]); px(x, 63, IRON[2]); }
    }
    for (const [x, r] of [[12, 4], [21, 3], [30, 3], [39, 4]]) {
      part(() => oval(x, 58, r, r, ball(x, 58, r, r, ["#3a344a", "#5c5672", "#8c88a6", "#c8c6da"])), IRON[0]);
      const a = (t % 8) / 8 * TAU / 4;
      line(x, 58, x + Math.cos(a) * (r - 1), 58 + Math.sin(a) * (r - 1), IRON[1]);
      line(x, 58, x - Math.cos(a) * (r - 1), 58 - Math.sin(a) * (r - 1), IRON[1]);
      px(x, 58, "#ffd436");
    }
  }
  function solid(t) {
    const { lift, P, M, E, W } = arm(t);
    part(() => { rect(14, 25, 4, 11, tube(14, 17, IRON)); rect(13, 24, 6, 2, IRON[3]); });
    part(() => {
      poly([[21, 20], [34, 20], [39, 26], [39, 40], [21, 40]], YEL[2]);
      rect(22, 20, 13, 2, YEL[3]); rect(22, 22, 2, 16, YEL[3]);
      px(23, 20, YEL[4]); px(24, 20, YEL[4]); px(25, 20, YEL[4]);
    });
    part(() => poly([[24, 23], [33, 23], [37, 28], [37, 36], [24, 36]], (x, y) => {
      const d = x + y;
      if (d >= 52 && d <= 53) return GLASS[3];
      if (d === 56) return GLASS[3];
      return y > 31 ? GLASS[0] : y > 27 ? GLASS[1] : GLASS[2];
    }), "#5a3410");
    rect(30, 23, 1, 13, YEL[1]);
    part(() => { rect(26, 17, 5, 3, t % 12 < 6 ? "#ff9a1c" : "#c8520c"); rect(27, 17, 2, 1, t % 12 < 6 ? "#fff0a0" : "#ff9a1c"); });
    part(() => poly([[10, 35], [39, 35], [43, 39], [43, 50], [7, 50], [6, 40]], (x, y) => y < 37 ? YEL[4] : y < 39 ? YEL[3] : y < 45 ? YEL[2] : y < 48 ? YEL[1] : YEL[0]));
    for (let i = 0; i < 4; i++) { rect(10, 39 + i * 2, 8, 1, "#7a4408"); rect(10, 40 + i * 2, 8, 1, YEL[3]); }
    rect(21, 38, 1, 11, YEL[0]); rect(22, 38, 1, 11, YEL[3]);
    rect(24, 41, 3, 2, IRON[1]); px(24, 41, IRON[4]);
    rect(7, 47, 36, 3, (x, y) => (x + y) % 6 < 3 ? IRON[1] : YEL[3]);
    part(() => rect(14, 51, 24, 2, IRON[2]));
    tracks(t);

    part(() => { line(39, 47, M[0] + 2, M[1] + 2, "#9aa4bc", 2); }, IRON[0]);
    part(() => { line(P[0], P[1], M[0], M[1], IRON[2], 7); line(M[0], M[1], E[0], E[1], IRON[2], 6); });
    line(P[0] - 1, P[1] - 2, M[0] - 1, M[1] - 2, IRON[4]);
    line(M[0] - 1, M[1] - 2, E[0] - 1, E[1] - 2, IRON[4]);
    line(P[0] + 2, P[1], M[0] + 2, M[1] + 1, IRON[1]);
    part(() => line(M[0] + 4, M[1], E[0] + (W[0] - E[0]) * 0.45 + 2, E[1] + (W[1] - E[1]) * 0.45 - 1, "#c8d0e4"), IRON[0]);
    part(() => line(E[0], E[1], W[0], W[1], IRON[2], 5));
    line(E[0] - 1, E[1] + 1, W[0] - 1, W[1], IRON[4]);

    const r = 0.28 * lift, cs = Math.cos(r), sn = Math.sin(r);
    const q = (x, y) => [W[0] + x * cs - y * sn, W[1] + x * sn + y * cs];
    part(() => {
      poly([q(-2, -2), q(3, -1), q(7, 4), q(7, 9), q(4, 12), q(-7, 11), q(-4, 5)], IRON[1]);
      poly([q(-2, 0), q(2, 0), q(5, 4), q(5, 8), q(-4, 8), q(-2, 4)], IRON[2]);
      path([q(3, -1), q(7, 4), q(7, 9), q(4, 12)], IRON[4]);
      path([q(-3, 5), q(5, 5)], IRON[3]);
    });
    for (const x of [-7, -3, 1]) part(() => poly([q(x, 11), q(x + 2, 11), q(x - 1, 15)], "#d8dcec"), IRON[0]);
    for (const p of [P, E, W]) {
      part(() => oval(p[0], p[1], 2.4, 2.4, ball(p[0], p[1], 2.4, 2.4, ["#57516e", "#8c88a6", "#c8c6da", "#ffffff"])), IRON[0]);
      px(p[0], p[1], IRON[1]);
    }
  }
  function effects(t) {
    for (let k = 0; k < 3; k++) {
      const d = (t + k * 16) % 48;
      if (d > 38) continue;
      const x = 16 - d * 0.14 + Math.sin(d * 0.3) * 1.5, y = 20 - d * 0.28, r = 1 + d / 18;
      part(() => oval(x, y, r, r, ball(x, y, r, r, ["#8c88a6", "#b8b6cc", "#dcdbe8", "#f6f6fc"])), "#57516e");
    }
    const { lift, W } = arm(t);
    if (lift > -0.5) {
      for (let k = 0; k < 3; k++) {
        const d = (t + k * 5) % 12, x = W[0] - 5 + k * 3, y = W[1] + 15 + d;
        if (y < 64) { rect(x, y, 2, 2, "#8a5428"); px(x, y, "#c88a48"); }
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
return veh_excavator_yellow_16bit;
},
function(){
const veh_red_motorcycle_16bit = (() => {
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
  const RED = ["#6e0c1c", "#a81420", "#dc2026", "#ff4c3a", "#ffa088"];
  const SIL = ["#4a4860", "#7c7c98", "#b4b8d0", "#e2e6f4", "#ffffff"];
  const TIRE = ["#131019", "#221d2b", "#37323f", "#57506a"];
  const ENG = ["#221e2c", "#3a354a", "#58536c", "#817c98"];
  function wheel(cx, t) {
    const cy = 52, a = (t % 6) / 6 * TAU / 5;
    part(() => oval(cx, cy, 11, 11, ball(cx, cy, 11, 11, TIRE)));
    part(() => oval(cx, cy, 7.4, 7.4, ball(cx, cy, 7.4, 7.4, SIL)), "#131019");
    oval(cx, cy, 5.4, 5.4, "#262132");
    for (let k = 0; k < 5; k++) {
      const b = a + k * TAU / 5;
      line(cx, cy, cx + Math.cos(b) * 6, cy + Math.sin(b) * 6, "#c9d2e6");
      px(cx + Math.cos(b + 0.35) * 9.4, cy + Math.sin(b + 0.35) * 9.4, "#8a82a2");
      px(cx + Math.cos(b + 0.6) * 9.4, cy + Math.sin(b + 0.6) * 9.4, "#6a6382");
    }
    part(() => oval(cx, cy, 2, 2, ball(cx, cy, 2, 2, SIL)), "#262132");
  }
  function solid(t) {
    const d = t % 4 < 2 ? 0 : 1;
    const P = (pts) => pts.map((p) => [p[0], p[1] + d]);
    wheel(17, t);
    wheel(55, t);
    part(() => line(17, 52, 33, 47 + d, ENG[2], 3));
    part(() => { line(55, 52, 47, 27 + d, SIL[2], 3); });
    line(54, 51, 47, 28 + d, SIL[4]);
    part(() => poly(P([[27, 39], [44, 38], [47, 46], [42, 55], [31, 55], [25, 47]]), (x, y) => y < 43 + d ? ENG[2] : y < 50 + d ? ENG[1] : ENG[0]));
    for (const y of [41, 44, 47]) { line(30, y + d, 43, y - 1 + d, ENG[3]); line(30, y + 1 + d, 43, y + d, ENG[0]); }
    part(() => oval(35, 50 + d, 4.5, 4.5, ball(35, 50 + d, 4.5, 4.5, SIL)), ENG[0]);
    oval(35, 50 + d, 1.5, 1.5, ENG[1]); px(34, 49 + d, SIL[4]);
    part(() => { path(P([[43, 45], [46, 52], [42, 57], [33, 57], [26, 55]]), SIL[2], 3); });
    path(P([[43, 45], [45, 52], [42, 56], [33, 56], [27, 54]]), SIL[4]);
    part(() => poly(P([[26, 52], [28, 57], [12, 52], [10, 47], [13, 46]]), (x, y) => {
      const v = y - (x * 0.3 + 45 + d);
      return v < -1 ? SIL[3] : v < 1 ? SIL[4] : v < 3 ? SIL[2] : SIL[1];
    }));
    line(10, 47 + d, 12, 51 + d, "#131019", 2);
    line(22, 50 + d, 23, 54 + d, SIL[1]);
    part(() => { path(P([[27, 37], [33, 47]]), RED[1], 3); path(P([[27, 37], [46, 35]]), RED[1], 2); });
    part(() => poly(P([[20, 38], [31, 38], [29, 46], [24, 44]]), RED[2]), K);
    line(22, 39 + d, 29, 39 + d, RED[3]); line(25, 42 + d, 28, 43 + d, SIL[3]);
    part(() => poly(P([[7, 32], [17, 33], [27, 35], [29, 40], [19, 40], [11, 37]]), (x, y) => y < 35 + d ? RED[3] : y < 38 + d ? RED[2] : RED[1]));
    line(11, 34 + d, 20, 35 + d, RED[4]);
    part(() => rect(6, 33 + d, 3, 3, t % 16 < 8 ? "#ff5a4a" : "#c81420"));
    part(() => poly(P([[15, 31], [19, 30], [28, 33], [31, 32], [32, 37], [28, 37], [17, 34]]), "#231e2c"));
    line(17, 31 + d, 27, 34 + d, "#6a637e");
    part(() => poly(P([[29, 34], [31, 29], [36, 26], [43, 26], [48, 30], [48, 34], [43, 38], [32, 39]]), ball(36, 30 + d, 14, 10, RED)));
    line(34, 29 + d, 39, 27 + d, RED[4]); line(40, 27 + d, 43, 28 + d, "#ffffff"); px(35, 29 + d, "#ffffff");
    path(P([[32, 36], [39, 34], [47, 32]]), SIL[3]);
    part(() => oval(39, 26 + d, 2, 1, SIL[2]), ENG[0]);
    part(() => {
      const p = [];
      for (let i = 0; i <= 10; i++) { const a = -2.55 + i * 0.17; p.push([55 + Math.cos(a) * 13.5, 52 + Math.sin(a) * 13.5]); }
      path(p, RED[2], 3);
    });
    line(48, 39, 53, 38, RED[4]);
    part(() => { path(P([[48, 28], [46, 21], [40, 20]]), ENG[2], 2); });
    part(() => rect(38, 19 + d, 5, 3, "#231e2c"));
    px(39, 19 + d, "#6a637e");
    part(() => line(47, 22 + d, 52, 17 + d, SIL[1]), K);
    part(() => oval(53, 15 + d, 3, 2.4, ball(53, 15 + d, 3, 2.4, SIL)));
    part(() => oval(47, 25 + d, 2.4, 2, "#3d82b8"), ENG[0]);
    px(46, 24 + d, "#d4f4ff");
    part(() => oval(53, 30 + d, 5, 5, ball(53, 30 + d, 5, 5, RED)));
    part(() => oval(55, 30 + d, 3.2, 3.6, ball(55, 30 + d, 3.2, 3.6, ["#e8a420", "#ffd848", "#fff4a8", "#ffffff"])), SIL[1]);
    px(54, 28 + d, "#ffffff"); px(54, 29 + d, "#ffffff");
  }
  function effects(t) {
    for (let k = 0; k < 2; k++) {
      const s = (t + k * 12) % 24;
      if (s > 19) continue;
      const x = 9 - s * 0.18, y = 45 - s * 0.45, r = 1 + s / 12;
      part(() => oval(x, y, r, r, ball(x, y, r, r, ["#b8b6cc", "#dcdbe8", "#ffffff"])), "#6a6684");
    }
    if (t % 24 >= 6 && t % 24 < 14) {
      line(60, 26, 63, 24, "#ffe45c"); line(60, 31, 64, 31, "#ffe45c"); line(60, 35, 63, 37, "#ffe45c");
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
return veh_red_motorcycle_16bit;
},
function(){
const veh_electric_scooter_16bit = (() => {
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
  const FRM = ["#16121e", "#28222f", "#423c50", "#6c6684", "#aaa6c0"];
  const BLU = ["#0c3c8c", "#1668d0", "#28a0f4", "#72d4ff", "#d8f6ff"];
  const SIL = ["#57546c", "#8a8aa6", "#c0c4da", "#eef0fa"];
  function wheel(cx, t) {
    const cy = 55, a = (t % 8) / 8 * TAU / 3;
    part(() => oval(cx, cy, 8, 8, ball(cx, cy, 8, 8, FRM.slice(0, 4))));
    part(() => oval(cx, cy, 5, 5, ball(cx, cy, 5, 5, SIL)), FRM[0]);
    oval(cx, cy, 3.4, 3.4, FRM[1]);
    for (let k = 0; k < 3; k++) {
      const b = a + k * TAU / 3;
      line(cx, cy, cx + Math.cos(b) * 4, cy + Math.sin(b) * 4, BLU[3]);
      px(cx + Math.cos(b + 0.7) * 6.6, cy + Math.sin(b + 0.7) * 6.6, FRM[4]);
    }
    oval(cx, cy, 1.4, 1.4, SIL[3]); px(cx, cy, FRM[2]);
  }
  function fender(cx, d, from, to) {
    part(() => {
      const p = [];
      for (let i = 0; i <= 10; i++) { const a = from + (to - from) * i / 10; p.push([cx + Math.cos(a) * 10.5, 55 + d + Math.sin(a) * 10.5]); }
      path(p, BLU[2], 3);
    });
  }
  function solid(t) {
    const d = t % 12 < 6 ? 0 : 1;
    part(() => line(26, 55 + d, 22, 63, SIL[1], 2));
    wheel(15, t);
    wheel(55, t);
    part(() => { line(15, 55, 22, 51 + d, FRM[2], 3); });
    fender(15, d, -2.7, -0.9);
    part(() => rect(6, 47 + d, 3, 4, t % 16 < 8 ? "#ff5048" : "#b81828"));
    px(6, 47 + d, "#ffb0a0");
    part(() => poly([[20, 48 + d], [46, 48 + d], [50, 52 + d], [46, 56 + d], [23, 56 + d], [19, 52 + d]], (x, y) => y < 50 + d ? FRM[3] : y < 54 + d ? FRM[2] : FRM[1]));
    rect(22, 47 + d, 23, 2, "#16121e");
    for (let x = 23; x < 44; x += 3) px(x, 47 + d, FRM[3]);
    rect(23, 52 + d, 23, 2, BLU[1]);
    const glow = (t * 1) % 24;
    for (let x = 23; x < 46; x++) if ((x - glow + 48) % 24 < 7) { px(x, 52 + d, BLU[3]); px(x, 53 + d, BLU[2]); }
    rect(25, 55 + d, 19, 1, BLU[3]);
    part(() => { line(47, 51 + d, 53, 47 + d, FRM[2], 4); line(53, 47 + d, 55, 55, FRM[2], 3); });
    part(() => line(53, 47 + d, 47, 14 + d, FRM[2], 4));
    line(52, 45 + d, 46, 14 + d, FRM[4]);
    line(52, 39 + d, 50, 28 + d, BLU[2], 2);
    line(51, 38 + d, 49, 29 + d, BLU[4]);
    part(() => oval(53, 45 + d, 2.6, 2.6, ball(53, 45 + d, 2.6, 2.6, SIL)));
    px(53, 45 + d, FRM[1]);
    fender(55, d, -2.3, -0.5);
    part(() => line(40, 13 + d, 54, 13 + d, FRM[2], 3));
    part(() => rect(35, 11 + d, 7, 4, (x, y) => y < 13 + d ? BLU[2] : BLU[1]));
    part(() => rect(53, 11 + d, 6, 4, (x, y) => y < 13 + d ? BLU[2] : BLU[1]));
    px(36, 11 + d, BLU[4]); px(54, 11 + d, BLU[4]);
    path([[38, 16 + d], [42, 18 + d], [46, 17 + d]], SIL[1]);
    part(() => rect(43, 8 + d, 7, 5, FRM[2]));
    rect(44, 9 + d, 5, 3, BLU[3]);
    rect(44 + Math.floor(t / 8) % 3, 10 + d, 2, 1, "#ffffff");
    part(() => poly([[46, 19 + d], [53, 18 + d], [55, 20 + d], [55, 25 + d], [52, 26 + d], [47, 25 + d]], FRM[2]));
    line(47, 20 + d, 52, 19 + d, FRM[4]);
    part(() => oval(55, 22 + d, 2, 3, t % 24 < 16 ? "#ffffff" : "#dcecff"), SIL[1]);
    px(54, 20 + d, "#fff4a8");
  }
  function effects(t) {
    const d = t % 12 < 6 ? 0 : 1, long = t % 24 < 16;
    if (long || t % 4 < 2) {
      const n = long ? 7 : 4, s = t % 4 < 2 ? 0 : 1;
      line(59 + s, 19 + d, 59 + s + n * 0.8, 16 + d, "#fff3a0");
      line(59 + s, 22 + d, 59 + s + n, 22 + d, "#ffffff", 2);
      line(59 + s, 26 + d, 59 + s + n * 0.8, 29 + d, "#fff3a0");
    }
    for (let k = 0; k < 3; k++) {
      const s = (t + k * 8) % 24;
      if (s < 14) line(9 - s * 0.15, 28 + k * 7, 15 - s * 0.35, 28 + k * 7, s < 7 ? "#72d4ff" : "#28a0f4");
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
return veh_electric_scooter_16bit;
},
function(){
const veh_passenger_jet_16bit = (() => {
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
  const TAIL = ["#0c3c8c", "#1660c0", "#2688e4", "#62bcff"];
  const SHADE = ["#7a86ae", "#a4b0d2", "#ccd6ee", "#eef3ff", "#ffffff"];
  function skin(top, bottom) {
    return (x, y) => {
      const v = (y - top) / (bottom - top);
      return v < 0.1 ? SHADE[3] : v < 0.46 ? SHADE[4] : v < 0.66 ? SHADE[3] : v < 0.84 ? SHADE[2] : SHADE[1];
    };
  }
  function engine(cx, cy, rx, ry, t) {
    part(() => {
      oval(cx, cy, rx, ry, ball(cx, cy, rx, ry, SHADE));
      rect(cx - rx - 2, cy - 1, 3, 3, "#57546c");
    });
    part(() => oval(cx + rx - 1, cy, 2, ry, "#d8deee"), "#57546c");
    oval(cx + rx - 1, cy, 1, ry - 1.4, "#251728");
    px(cx + rx - 1, cy + (Math.floor(t / 2) % 3) - 1, "#8a8aa6");
    rect(cx - rx * 0.3, cy - ry + 1, 2, Math.round(ry * 2) - 1, TAIL[2]);
  }
  function solid(t) {
    const b = Math.round(2 * wave(t));
    const P = (pts) => pts.map((p) => [p[0], p[1] + b]);
    part(() => poly(P([[29, 34], [23, 19], [29, 18], [47, 33]]), SHADE[1]));
    line(29, 20 + b, 42, 31 + b, SHADE[2]);
    part(() => poly(P([[23, 19], [22, 16], [27, 15], [29, 18]]), TAIL[1]));
    engine(38, 25 + b, 6, 3, t);
    part(() => poly(P([[10, 31], [5, 25], [10, 25], [19, 31]]), SHADE[1]));
    part(() => poly(P([[10, 34], [7, 13], [15, 12], [28, 33]]), (x, y) => x - y * 0.55 < -4 ? TAIL[2] : TAIL[1]));
    line(10, 16 + b, 12, 30 + b, TAIL[3]);
    line(10, 14 + b, 15, 14 + b, TAIL[3]);
    path(P([[11, 22], [17, 22], [23, 28]]), "#ffffff", 2);
    part(() => {
      rect(19, 31 + b, 36, 14, skin(31 + b, 44 + b));
      oval(54, 37.5 + b, 11, 6.8, skin(31 + b, 44 + b));
      poly(P([[20, 31], [8, 31], [6, 33], [8, 35], [20, 44]]), skin(31 + b, 44 + b));
    });
    const sweep = (t * 3) % 96;
    for (let x = 7; x <= 63; x++) {
      px(x, 40 + b, TAIL[2]);
      if (x > 9 && x < 62) px(x, 41 + b, TAIL[1]);
    }
    for (let x = 20; x <= 48; x += 4) {
      rect(x, 35 + b, 2, 3, "#2c5c94");
      px(x, 35 + b, "#a8e0ff");
    }
    rect(52, 34 + b, 1, 8, SHADE[1]); rect(53, 34 + b, 1, 8, "#ffffff");
    part(() => poly(P([[56, 33], [60, 34], [63, 37], [57, 37]]), "#1c4478"), "#57546c");
    px(57, 34 + b, "#d4f4ff"); px(58, 34 + b, "#d4f4ff"); px(59, 35 + b, "#6ab4e8");
    for (let y = 31; y <= 39; y++) {
      const x = Math.round(sweep - (y - 31) * 0.7);
      if (x > 19 && x < 55 && (x - 20) % 4 > 1) { px(x, y + b, "#a8e0ff"); px(x + 1, y + b, "#ffffff"); }
    }
    part(() => poly(P([[10, 37], [4, 46], [10, 46], [23, 38]]), SHADE[2]));
    line(9, 45 + b, 19, 38 + b, "#ffffff");
    part(() => poly(P([[29, 40], [17, 56], [25, 57], [48, 40]]), (x, y) => y < 44 + b ? SHADE[3] : SHADE[2]));
    line(30, 41 + b, 20, 55 + b, "#ffffff");
    line(36, 43 + b, 25, 54 + b, SHADE[1]);
    part(() => poly(P([[17, 56], [25, 57], [23, 60], [15, 59]]), TAIL[2]));
    rect(35, 43 + b, 7, 5, SHADE[1]);
    engine(39, 50 + b, 9, 4.6, t);
    part(() => rect(15, 58 + b, 2, 2, t % 16 < 4 ? "#ff5a48" : "#a01828"), K);
  }
  function effects(t) {
    const lines = [[0, 7], [12, 62], [24, 12], [36, 58]];
    for (const [o, y] of lines) {
      const s = (t + o) % 48, x = y < 30 ? 62 - s * 0.8 : 62 - s * 0.4;
      line(x, y, x + 5, y, "#8cc8ff");
      px(x + 6, y, "#d8f0ff");
    }
    if (t % 16 < 4) { px(15, 57 + Math.round(2 * wave(t)), "#ffb0a0"); }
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
return veh_passenger_jet_16bit;
},
function(){
const veh_pirate_ship_mini_16bit = (() => {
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
  const WOOD = ["#3f1c10", "#6a3018", "#94501f", "#bc732e", "#e29c4c"];
  const SAIL = ["#b4b2d2", "#d8d6ea", "#f4f2fa", "#ffffff"];
  const SEA = ["#0c3c8c", "#1668c8", "#2a9ae4", "#62cdf4", "#e8fcff"];
  function motion(t) {
    const bob = Math.round(1.4 * wave(t)), roll = 0.05 * wave(t, 48, 1.4);
    return (x, y) => [x, y + bob + Math.round((x - 36) * roll)];
  }
  function sailShape(M, x0, x1, y0, y1, b) {
    const p = [M(x0, y0), M(x1, y0)];
    for (let i = 1; i <= 6; i++) { const s = i / 7; p.push(M(x1 + Math.sin(s * Math.PI) * b, y0 + (y1 - y0) * s)); }
    p.push(M(x1 - 1, y1), M((x0 + x1) / 2 + b * 0.6, y1 - 3), M(x0, y1));
    for (let i = 1; i <= 6; i++) { const s = 1 - i / 7; p.push(M(x0 + Math.sin(s * Math.PI) * b * 0.7, y0 + (y1 - y0) * s)); }
    return p;
  }
  function sail(M, x0, x1, y0, y1, b) {
    const pts = sailShape(M, x0, x1, y0, y1, b), w = x1 - x0;
    part(() => poly(pts, (x, y) => {
      const u = (x - x0 - b * 0.5) / w;
      return u < 0.14 ? SAIL[0] : u < 0.3 ? SAIL[1] : u < 0.5 ? SAIL[2] : u < 0.78 ? SAIL[3] : u < 0.92 ? SAIL[2] : SAIL[1];
    }));
    for (const f of [0.33, 0.67]) {
      const yy = y0 + (y1 - y0) * f;
      path([M(x0 + 3, yy), M((x0 + x1) / 2 + b * 0.6, yy + 1), M(x1 + b * 0.5 - 2, yy)], SAIL[1]);
    }
    part(() => line(...M(x0 - 1, y0 - 1), ...M(x1 + 1, y0 - 1), WOOD[2], 2));
  }
  function solid(t) {
    const M = motion(t), b = 3 + 1.6 * wave(t, 24);
    part(() => { line(...M(38, 4), ...M(38, 40), WOOD[1], 2); line(...M(20, 16), ...M(20, 38), WOOD[1], 2); });
    part(() => {
      for (let i = 0; i <= 16; i++) {
        const p = t / 12 * TAU, dy = Math.round(Math.sin(i * 0.55 - p) * 1.6 * i / 16);
        const h = i < 11 ? 6 : 6 - Math.round((i - 10) * 0.5);
        for (let j = 0; j < h; j++) {
          if (i > 13 && j === Math.floor(h / 2)) continue;
          const q = M(40 + i, 2 + dy + j + Math.floor((6 - h) / 2));
          px(q[0], q[1], Math.cos(i * 0.55 - p) > 0.4 ? "#ff5a4a" : j >= h - 2 ? "#a81428" : "#e0242c");
        }
      }
    });
    part(() => oval(...M(38, 2), 1.5, 1.5, "#ffd448"));
    sail(M, 30, 46, 13, 18, b * 0.7);
    sail(M, 12, 27, 21, 34, b * 0.8);
    sail(M, 28, 50, 22, 38, b);
    const s = M(40, 29);
    oval(s[0], s[1], 3.4, 2.8, "#3a2844");
    rect(s[0] - 2, s[1] + 2, 5, 2, "#3a2844");
    rect(s[0] - 2, s[1] - 1, 2, 2, "#ffffff"); rect(s[0] + 1, s[1] - 1, 2, 2, "#ffffff");
    px(s[0], s[1] + 3, "#ffffff"); px(s[0], s[1] + 1, "#ffffff");
    line(s[0] - 5, s[1] + 4, s[0] + 5, s[1] + 7, "#3a2844");
    line(s[0] + 5, s[1] + 4, s[0] - 5, s[1] + 7, "#3a2844");
    part(() => line(...M(57, 42), ...M(65, 33), WOOD[2], 2));
    line(...M(38, 8), ...M(63, 35), "#5a3a34");
    part(() => poly([M(7, 35), M(21, 35), M(23, 42), M(50, 42), M(53, 38), M(63, 39), M(58, 49), M(52, 57), M(18, 57), M(11, 49)], (x, y) => {
      const v = y - M(x, 0)[1];
      if (v < 38) return WOOD[3];
      if (v % 4 === 1) return WOOD[1];
      if (v % 4 === 2) return x < 30 ? WOOD[4] : WOOD[3];
      return v > 50 ? WOOD[1] : WOOD[2];
    }));
    path([M(8, 38), M(21, 38)], "#ffd448");
    path([M(13, 44), M(57, 44)], "#ffd448");
    path([M(13, 45), M(56, 45)], "#b07018");
    for (const x of [11, 16]) {
      const p = M(x, 40);
      rect(p[0], p[1], 3, 3, "#ffe468"); rect(p[0], p[1] + 2, 3, 1, "#e89820"); px(p[0] + 1, p[1], "#5a2c10");
    }
    for (const x of [25, 35, 45]) {
      const p = M(x, 49);
      oval(p[0], p[1], 2.6, 2.6, "#ffd448");
      oval(p[0], p[1], 1.6, 1.6, "#251728");
      px(p[0] - 1, p[1] - 1, "#8a82a2");
    }
    part(() => oval(...M(61, 41), 2, 2, "#ffd448"), WOOD[0]);
    px(...M(60, 40), "#fff4a8");
    const crest = (x) => 55 + Math.round(1.7 * Math.sin(x * 0.34 - t / 24 * TAU));
    part(() => {
      for (let x = 6; x <= 66; x++) {
        const top = crest(x) + Math.round(Math.max(0, Math.abs(x - 36) - 26) * 0.6);
        const bottom = 64 - Math.round(Math.pow(Math.max(0, Math.abs(x - 36) - 20) / 10, 2) * 2.2);
        for (let y = top; y <= bottom; y++) {
          const v = y - top;
          px(x, y, v === 0 ? SEA[4] : v === 1 ? SEA[3] : v < 5 ? SEA[2] : v < 7 ? SEA[1] : SEA[0]);
        }
      }
    }, "#0a2a64");
    for (let k = 0; k < 6; k++) {
      const x = 10 + ((k * 11 + Math.floor(t / 2)) % 48), y = 59 + (k % 3) * 2;
      line(x, y, x + 3, y, SEA[3]);
    }
  }
  function effects(t) {
    for (let k = 0; k < 3; k++) {
      const s = (t + k * 8) % 24;
      if (s > 13) continue;
      const x = 56 + s * 0.6 + k, y = 53 - Math.sin(s / 13 * Math.PI) * (7 + k * 2);
      rect(x, y, 2, 2, "#e8fcff"); px(x + 1, y + 1, "#62cdf4");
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
return veh_pirate_ship_mini_16bit;
},
function(){
const veh_space_capsule_16bit = (() => {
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
  const HULL = ["#7c84ac", "#a6b0d4", "#d2daf0", "#f2f6ff", "#ffffff"];
  const NOIR = ["#17121f", "#2a2438", "#443d58", "#6c6488"];
  const shake = (t) => [0, 0, 1, 0, 0, -1][t % 6];
  function solid(t) {
    const d = shake(t), f = [0, 3, 1, 4, 2, 3][t % 6], j = t % 2;
    const flame = (w, len, col) => poly([[36 + d - w, 49], [36 + d + w, 49], [36 + d + w + 2 - j, 54], [36 + d + w * 0.4, 52 + len * 0.6], [36 + d + j * 2 - 1, 49 + len], [36 + d - w * 0.5, 53 + len * 0.5], [36 + d - w - 1 - j, 55]], col);
    part(() => flame(6, 14 + f, "#f2441c"), "#8a1420");
    flame(4.5, 11 + f, "#ff8c14");
    flame(3, 8 + f * 0.7, "#ffd824");
    flame(1.6, 5 + f * 0.5, "#fffbe0");
    part(() => { poly([[28 + d, 34], [20 + d, 45], [19 + d, 53], [29 + d, 47]], NOIR[2]); });
    line(27 + d, 36, 21 + d, 45, NOIR[3]); line(20 + d, 46, 20 + d, 52, "#ff8c14");
    part(() => { poly([[44 + d, 34], [52 + d, 45], [53 + d, 53], [43 + d, 47]], NOIR[1]); });
    line(45 + d, 36, 51 + d, 45, NOIR[2]); line(52 + d, 46, 52 + d, 52, "#ff8c14");
    part(() => poly([[31 + d, 46], [41 + d, 46], [43 + d, 50], [29 + d, 50]], tube(29 + d, 43 + d, ["#3a354a", "#5c5672", "#8c88a6", "#c8c6da"])));
    line(30 + d, 49, 42 + d, 49, NOIR[1]);
    part(() => {
      poly([[36 + d, 5], [40 + d, 9], [43 + d, 14], [44 + d, 19], [44 + d, 46], [28 + d, 46], [28 + d, 19], [29 + d, 14], [32 + d, 9]], tube(27 + d, 45 + d, HULL));
    });
    const black = tube(27 + d, 45 + d, NOIR);
    poly([[36 + d, 5], [40 + d, 9], [41 + d, 11], [31 + d, 11], [32 + d, 9]], black);
    rect(28 + d, 31, 17, 4, black);
    rect(28 + d, 43, 17, 3, black);
    rect(29 + d, 15, 15, 1, "#a6b0d4");
    rect(28 + d, 35, 17, 1, "#ff8c14");
    for (let y = 37; y <= 41; y += 2) { rect(31 + d, y, 2, 1, NOIR[2]); }
    rect(38 + d, 37, 4, 3, "#e0242c"); rect(38 + d, 37, 2, 1, "#2a5cc8");
    rect(34 + d, 32, 1, 2, "#c8c6da"); rect(38 + d, 32, 1, 2, "#c8c6da");
    part(() => oval(36 + d, 23, 4.6, 4.6, ball(36 + d, 23, 4.6, 4.6, ["#6c6488", "#9a94b4", "#d2d0e4", "#ffffff"])), NOIR[0]);
    oval(36 + d, 23, 3, 3, ball(36 + d, 23, 3, 3, ["#123a78", "#1c62b8", "#3ca4ec", "#a0e4ff"]));
    px(35 + d, 21, "#ffffff"); px(34 + d, 22, "#ffffff"); px(37 + d, 25, "#72d4ff");
    rect(32 + d, 12, 1, 3, "#ffffff"); rect(31 + d, 17, 1, 13, "#ffffff"); rect(31 + d, 36, 1, 6, "#ffffff");
  }
  function effects(t) {
    for (const side of [-1, 1]) {
      for (let k = 2; k >= 0; k--) {
        const s = (t + k * 8 + (side > 0 ? 3 : 0)) % 24;
        const x = 36 + side * (7 + s * 0.7), y = 60 + s * 0.08, r = s < 18 ? 2.6 + s * 0.2 : 2.6 + (24 - s) * 0.6;
        part(() => {
          oval(x, y, r, r * 0.85, ball(x, y, r, r * 0.85, ["#a6a2c4", "#ccc9e0", "#ecebf6", "#ffffff"]));
          oval(x - side * r * 0.6, y + 1, r * 0.6, r * 0.5, "#dcdaec");
        }, "#57516e");
      }
    }
    for (const [x, o, len] of [[10, 0, 5], [17, 22, 4], [55, 11, 4], [62, 33, 5]]) {
      const y = 5 + ((t * 2 + o) % 48);
      line(x, y, x, Math.min(52, y + len), "#8cc0ff");
      px(x, Math.min(52, y + len) + 1, "#e0f0ff");
    }
    for (let k = 0; k < 4; k++) {
      const s = (t + k * 3) % 12;
      rect(36 + (k % 2 ? 1 : -1) * (6 + s * 0.7), 51 + s * 0.6, 1, 2, s < 6 ? "#ffd824" : "#ff8c14");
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
return veh_space_capsule_16bit;
},
function(){
const nat_daisy_yellow_16bit = (() => {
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
  const GRN = ["#14482a", "#1f6a30", "#339038", "#5cb840", "#a4e060"];
  function petal(cx, cy, a, len, w, color) {
    const ex = Math.cos(a), ey = Math.sin(a) * 0.95, nx = -Math.sin(a), ny = Math.cos(a);
    const at = (r, s) => [cx + ex * r + nx * s, cy + ey * r + ny * s];
    poly([at(4, -1.4), at(len * 0.6, -w), at(len - 2, -w * 0.8), at(len, -0.8), at(len, 0.8), at(len - 2, w * 0.8), at(len * 0.6, w), at(4, 1.4)], color);
  }
  function solid(t) {
    const s = wave(t), hx = 36 + 3 * s, hy = 26;
    const stem = qbez([36, 66], [33, 48], [hx, hy + 6]);
    part(() => { leaf(35, 60, 16 + s, 48 + s, 5.5, GRN[3], GRN[2], GRN[4]); }, "#0e3020");
    part(() => { leaf(36, 64, 56 + s, 54 - s, 5.5, GRN[3], GRN[2], GRN[4]); }, "#0e3020");
    part(() => { path(stem, GRN[2], 3); });
    path(stem.map((p) => [p[0] - 1, p[1]]), GRN[4]);
    path(stem.map((p) => [p[0] + 1, p[1]]), GRN[1]);
    const gleam = Math.floor(t / 4);
    for (let k = 0; k < 12; k++) {
      const a = (k + 0.5) * TAU / 12 - Math.PI / 2 + s * 0.05;
      part(() => petal(hx, hy, a, 19, 3, Math.sin(a) < -0.2 ? "#f0b81c" : "#dc9812"), "#8a520c");
    }
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 - Math.PI / 2 + s * 0.05;
      const lit = -Math.cos(a) * 0.5 - Math.sin(a) * 0.6;
      const on = k === gleam;
      const base = on ? "#fffcc8" : lit > 0.3 ? "#fff264" : lit > -0.3 ? "#ffe438" : "#fcd020";
      part(() => petal(hx, hy, a, 21, 3.6, base), "#a86c10");
      const ex = Math.cos(a), ey = Math.sin(a) * 0.95;
      line(hx + ex * 9, hy + ey * 9, hx + ex * 14, hy + ey * 14, lit > 0 ? "#ffd018" : "#eaaa14");
      line(hx + ex * 14 - Math.sin(a), hy + ey * 14 + ex, hx + ex * 18 - Math.sin(a), hy + ey * 18 + ex, "#fffa9c");
    }
    part(() => oval(hx, hy, 9, 8.4, ball(hx, hy, 9, 8.4, ["#8a3408", "#c85a0c", "#f08414", "#ffac24", "#ffd854"])), "#6a2c08");
    for (let i = 1; i < 34; i++) {
      const r = Math.sqrt(i) * 1.38, a = i * 2.39996;
      const x = hx + Math.cos(a) * r, y = hy + Math.sin(a) * r * 0.92;
      px(x, y, x + y < hx + hy - 3 ? "#ffe468" : x + y > hx + hy + 4 ? "#a84408" : "#d86a0c");
    }
    rect(hx - 4, hy - 5, 2, 2, "#fff4b0");
  }
  function effects(t) {
    const hx = 36 + 3 * wave(t);
    twinkle(t, 6, hx - 17, 11);
    twinkle(t, 22, hx + 19, 18);
    twinkle(t, 36, 57, 41);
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
return nat_daisy_yellow_16bit;
},
function(){
const nat_red_poppy_16bit = (() => {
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
  const GRN = ["#14482a", "#1f6a30", "#339038", "#5cb840", "#a4e060"];
  function bloom(cx, cy, dir, spread, R, t, ph, dim) {
    const pts = [[cx, cy]];
    for (let i = 0; i <= 18; i++) {
      const q = i / 9 - 1, a = dir + q * spread;
      const r = R * (1 - 0.3 * q * q) + Math.sin(q * 8 + ph + wave(t, 24, ph) * 0.8) * 0.9;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.92]);
    }
    part(() => poly(pts, (x, y) => {
      const dx = x - cx, dy = (y - cy) / 0.92;
      const u = Math.hypot(dx, dy) / R;
      const side = Math.atan2(Math.sin(Math.atan2(dy, dx) - dir), Math.cos(Math.atan2(dy, dx) - dir)) / spread;
      let i = u < 0.34 ? 0 : u < 0.52 ? 2 : u < 0.72 ? 3 : u < 0.88 ? 4 : 5;
      if (side > 0.55 && i > 1) i--;
      return ["#4a0a20", "#8c0c1c", "#c01420", "#e82420", "#ff4830", "#ff7c58"][Math.max(0, i - dim)];
    }), "#5a0814");
    for (let k = -2; k <= 2; k++) {
      const a = dir + k * spread * 0.32;
      line(cx + Math.cos(a) * R * 0.38, cy + Math.sin(a) * R * 0.35, cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.66, "#c81822");
    }
  }
  function solid(t) {
    const s = wave(t), hx = 37 + 2.4 * s, hy = 27 + 0.8 * wave(t, 24);
    const stem = qbez([36, 66], [42, 50], [hx, hy + 5]);
    const budStem = qbez([36, 62], [22, 44], [15 + s, 46 + s]);
    part(() => { leaf(36, 64, 60 + s, 52 - s, 5, GRN[3], GRN[1], GRN[4]); }, "#0e3020");
    part(() => { path([[60 + s, 52 - s], [54, 52]], GRN[3]); leaf(36, 66, 14, 62, 3.6, GRN[2], GRN[1], GRN[3]); }, "#0e3020");
    part(() => { path(budStem, GRN[2], 2); path(stem, GRN[2], 2); });
    path(stem, GRN[3]);
    for (let i = 2; i < 11; i += 2) { px(stem[i][0] - 1, stem[i][1], GRN[4]); px(stem[i][0] + 2, stem[i][1] + 1, GRN[4]); }
    const bx = 15 + s, by = 50 + s;
    part(() => oval(bx, by, 4, 5.4, ball(bx, by, 4, 5.4, GRN)), "#0e3020");
    part(() => poly([[bx - 2, by + 2], [bx, by + 8], [bx + 2, by + 2]], "#e82420"), "#5a0814");
    line(bx, by - 4, bx, by + 2, GRN[0]);
    for (let k = -1; k <= 1; k += 2) px(bx + k * 3, by - 1, GRN[4]);
    const f = (ph) => 0.07 * wave(t, 24, ph), g = (ph) => 1.1 * wave(t, 24, ph + 1);
    bloom(hx, hy, -Math.PI / 2 + f(0), 1.04, 22 + g(0), t, 0.5, 1);
    bloom(hx, hy, Math.PI + 0.1 + f(2), 1.02, 24 + g(2), t, 2.2, 0);
    bloom(hx, hy, -0.1 + f(4), 1.02, 24 + g(4), t, 4.1, 0);
    bloom(hx, hy + 1, Math.PI / 2 + f(1), 1.08, 19 + g(1), t, 1.4, 0);
    const spin = wave(t) * 0.15;
    for (let k = 0; k < 14; k++) {
      const a = k * TAU / 14 + spin, x = hx + Math.cos(a) * 8, y = hy + Math.sin(a) * 6.8;
      line(hx, hy, x, y, "#2c0c24");
      rect(x, y, 2, 2, k % 3 === 0 ? "#ffd848" : "#1c0c1c");
    }
    part(() => oval(hx, hy, 4.6, 4.2, ball(hx, hy, 4.6, 4.2, ["#14100f", "#2a3818", "#4c6c24", "#80a838", "#c0dc6c"])), "#1c0c1c");
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 + 0.5;
      line(hx, hy, hx + Math.cos(a) * 3, hy + Math.sin(a) * 2.6, "#243014");
    }
    px(hx - 2, hy - 2, "#f0ffb0");
  }
  function effects(t) {
    twinkle(t, 10, 20, 12, "#ff8c78");
    twinkle(t, 34, 58, 44, "#ff8c78");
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
return nat_red_poppy_16bit;
},
function(){
const nat_blue_forget_me_not_16bit = (() => {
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
  const GRN = ["#14482a", "#1f6a30", "#339038", "#5cb840", "#a4e060"];
  const BLUE = ["#2050b8", "#2e74dc", "#4c9cf8", "#80c4ff", "#c4e6ff"];
  const FLOWERS = [[35, 13, 0.4, 0.3], [20, 22, 0.1, 1.9], [51, 20, 0.9, 3.4], [34, 27, 0.7, 5.0], [52, 35, 0.2, 2.4], [18, 37, 1.0, 4.2], [36, 41, 0.15, 0.9]];
  function spot(f, t) {
    return [f[0] + Math.round(2 * wave(t, 48, f[3] * 0.4)), f[1] + Math.round(0.8 * wave(t, 24, f[3]))];
  }
  function bud(x, y, col) {
    part(() => oval(x, y, 2.2, 2.6, ball(x, y, 2.2, 2.6, col)), "#3c2a78");
  }
  function solid(t) {
    const sw = wave(t);
    part(() => {
      leaf(35, 65, 9 + sw, 53 + sw, 5.6, GRN[3], GRN[2], GRN[4]);
      leaf(37, 65, 63 + sw, 54 - sw, 5.6, GRN[3], GRN[1], GRN[4]);
    }, "#0e3020");
    part(() => {
      leaf(35, 65, 22 + sw, 47, 4, GRN[2], GRN[1], GRN[3]);
      leaf(37, 65, 52 + sw, 47, 4, GRN[2], GRN[1], GRN[3]);
    }, "#0e3020");
    part(() => {
      for (const f of FLOWERS) {
        const p = spot(f, t);
        path(qbez([36, 66], [36, p[1] + 18], p), GRN[2], 2);
      }
      path(qbez([36, 60], [20, 30], [9 + sw, 27]), GRN[3]);
      path(qbez([36, 60], [56, 24], [63 + sw, 24]), GRN[3]);
      path(qbez([36, 50], [40, 14], [49 + sw, 8]), GRN[3]);
    });
    bud(9 + sw, 27, ["#7a4cb0", "#a878e0", "#d8acff", "#ffd8f0"]);
    bud(11 + sw, 32, BLUE);
    bud(63 + sw, 24, ["#7a4cb0", "#a878e0", "#d8acff", "#ffd8f0"]);
    bud(62 + sw, 47, BLUE);
    bud(49 + sw, 8, BLUE);
    for (const f of FLOWERS) {
      const [x, y] = spot(f, t), rot = f[2] + 0.08 * wave(t, 24, f[3]);
      for (let k = 0; k < 5; k++) {
        const a = rot + k * TAU / 5, cx = x + Math.cos(a) * 4.9, cy = y + Math.sin(a) * 4.7;
        part(() => oval(cx, cy, 3.5, 3.5, ball(cx - 0.5, cy - 0.5, 5, 5, BLUE)), "#183478");
      }
      for (let k = 0; k < 5; k++) {
        const a = rot + k * TAU / 5;
        line(x + Math.cos(a) * 3, y + Math.sin(a) * 3, x + Math.cos(a) * 5, y + Math.sin(a) * 5, "#2e74dc");
        px(x + Math.cos(a + TAU / 10) * 3.4, y + Math.sin(a + TAU / 10) * 3.4, "#ffffff");
      }
      part(() => oval(x, y, 2, 2, ball(x, y, 2, 2, ["#d87c10", "#ffb418", "#ffdc30", "#fff8a0"])), "#8a5410");
      px(x, y, "#a85408");
    }
  }
  function effects(t) {
    const at = [[0, 7, 10], [1, 5, 20], [2, 22, 30], [3, 34, 42]];
    for (const [i, a, b] of at) {
      const p = spot(FLOWERS[i * 2], t);
      twinkle(t, a, p[0] - 6, p[1] - 5, "#a8dcff");
      if (i === 1) twinkle(t, b, p[0] + 6, p[1] + 2, "#a8dcff");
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
return nat_blue_forget_me_not_16bit;
},
function(){
const nat_dandelion_yellow_16bit = (() => {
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
  const GRN = ["#14482a", "#1f6a30", "#339038", "#5cb840", "#a4e060"];
  function jag(bx, by, tx, ty, w, light, dark) {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy), ex = dx / len, ey = dy / len, nx = -ey, ny = ex;
    const at = (s, h) => [bx + dx * s + nx * h, by + dy * s + ny * h + Math.sin(s * Math.PI) * -3];
    const side = (sg) => {
      const p = [at(0, sg)];
      for (const [s, k] of [[0.2, 0.9], [0.3, 0.35], [0.46, 1.2], [0.55, 0.4], [0.72, 1.1], [0.8, 0.45]]) p.push(at(s, sg * w * k));
      p.push(at(1, 0));
      return p;
    };
    const mid = [at(1, 0), at(0.75, 0), at(0.5, 0), at(0.25, 0), at(0, 0)];
    const first = ny < 0;
    poly(side(1).concat(mid), first ? light : dark);
    poly(side(-1).concat(mid), first ? dark : light);
    path(mid, "#b8ec78");
  }
  function ring(cx, cy, n, r0, r1, off, color, tip, edge) {
    part(() => {
      for (let k = 0; k < n; k++) {
        const a = k * TAU / n + off, r = r1 + (k % 2) - (k % 5 === 0 ? 1.5 : 0);
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.88;
        line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.88, x, y, color, 2);
        px(x, y, tip);
      }
    }, edge);
  }
  function solid(t) {
    const s = wave(t), hx = 36 + 2.6 * s, hy = 25;
    part(() => jag(35, 63, 18 + s, 38 + s, 5.6, GRN[3], GRN[2]), "#0e3020");
    part(() => jag(37, 63, 55 + s, 40 - s, 5.6, GRN[2], GRN[1]), "#0e3020");
    part(() => jag(34, 64, 7 + s, 55 + s, 6.4, GRN[3], GRN[2]), "#0e3020");
    part(() => jag(38, 64, 65 + s, 55 - s, 6.4, GRN[3], GRN[1]), "#0e3020");
    const budStem = qbez([38, 63], [56, 58], [61 + s, 45]);
    part(() => { path(budStem, "#74a844", 2); });
    part(() => oval(61 + s, 41, 3.4, 4.6, ball(61 + s, 41, 3.4, 4.6, GRN)), "#0e3020");
    part(() => poly([[59 + s, 38], [60 + s, 32], [62 + s, 35], [64 + s, 32], [64 + s, 38]], "#ffc818"), "#8a520c");
    path([[59 + s, 43], [58 + s, 38]], GRN[4]);
    const stem = qbez([36, 66], [33, 50], [hx, hy + 12]);
    part(() => { path(stem, "#74b044", 4); });
    path(stem.map((p) => [p[0] - 1, p[1]]), "#c8ee80");
    path(stem.map((p) => [p[0] + 1, p[1]]), "#488830");
    part(() => {
      for (const k of [-9, -4, 1, 6]) poly([[hx + k, hy + 11], [hx + k * 1.5 + 1, hy + 19], [hx + k + 5, hy + 12]], GRN[3]);
      oval(hx, hy + 11, 8, 4, GRN[2]);
    }, "#0e3020");
    ring(hx, hy, 22, 6, 18, 0.05 * s, "#f09c0c", "#ffb818", "#8a4a04");
    ring(hx, hy - 1, 19, 4, 13.5, 0.17 - 0.05 * s, "#ffbc12", "#ffd828", "#d07c08");
    ring(hx, hy - 2, 14, 2, 9.5, 0.05 * s, "#ffd41c", "#fff054", "#e8980c");
    part(() => oval(hx, hy - 2, 6, 5, ball(hx, hy - 2, 6, 5, ["#e08c0c", "#f8b012", "#ffd01c", "#ffe840", "#fff894"])), "#b4700c");
    for (let i = 1; i < 26; i++) {
      const r = Math.sqrt(i) * 1.25, a = i * 2.39996 + 0.4 * s;
      px(hx + Math.cos(a) * r, hy - 2 + Math.sin(a) * r * 0.85, i % 3 === 0 ? "#fffcb4" : i % 3 === 1 ? "#f0a00c" : "#ffdc28");
    }
  }
  function effects(t) {
    const hx = 36 + 2.6 * wave(t);
    twinkle(t, 4, hx - 15, 13);
    twinkle(t, 20, hx + 15, 15);
    twinkle(t, 34, hx - 4, 7);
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
return nat_dandelion_yellow_16bit;
}
]);
