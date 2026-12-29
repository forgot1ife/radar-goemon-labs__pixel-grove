window.pixelBatch("7911-16bit",[
function(){
const marina_power_pedestal_16bit = (() => {
  // マリーナ給電柱　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
    const white = R("#8794bc #b4c0e0 #dae2f4 #f2f6ff #fffefd");
    const navy = R("#101d4a #1b3270 #2a4f9e #4474c4 #7aa8e4");
    const yel = R("#9a5a10 #d8901c #ffc52e #ffe46a #fff6b8");
    const g = 0.5 + 0.5 * wave(t, 48, -1.57);
    // 桟橋の板
    const plank = R("#5a3020 #8a5030 #b87844 #dca466");
    part(() => { poly([[8, 56], [56, 56], [61, 61], [5, 61]], vgrad(56, 61, [plank[3], plank[2], plank[1]])); });
    for (const x of [18, 32, 46]) line(x, 56, x + (x - 32) / 3, 61, plank[0]);
    // 台座と柱
    part(() => { rr(21, 53, 24, 6, 2, tube(21, 45, navy)); });
    part(() => { rr(24, 21, 18, 33, 2, tube(24, 42, white)); });
    part(() => { rr(24, 21, 18, 6, 2, tube(24, 42, navy)); });
    part(() => { rect(24, 44, 18, 6, tube(24, 42, navy)); });
    rect(24, 47, 18, 1, W);
    // コンセントと水栓
    part(() => { rr(27, 29, 11, 11, 2, navy[2]); });
    rect(28, 30, 9, 1, navy[4]);
    part(() => { oval(32, 35, 3.5, 3.5, ball(31, 34, 5, 5, yel)); });
    rect(30, 34, 2, 2, K); rect(33, 34, 2, 2, K);
    rect(27, 52, 3, 1, navy[4]);
    rect(36, 41, 2, 2, t % 24 < 14 ? rgb("#4ce08a") : rgb("#1f7a50"));
    part(() => { rect(18, 39, 6, 3, rgb("#c8cfe0")); rect(18, 41, 3, 4, rgb("#c8cfe0")); rect(19, 36, 3, 3, rgb("#e82f46")); });
    const dq = (t % 24) / 24;
    part(() => { oval(19, 46 + dq * 8, 1, dq < 0.3 ? 1 : 1.5, rgb("#8fdcff")); }, navy[2]);
    // 給電ケーブル
    part(() => { rect(41, 29, 5, 3, navy[1]); });
    const sw = Math.round(wave(t, 48));
    for (let k = 0; k < 3; k++) {
      part(() => { arc(49 + sw * (k > 0), 38 + k * 4, 7 - (k === 2), 6, 0, Math.PI * 2, yel[2], 3); }, yel[0]);
      arc(49 + sw * (k > 0), 38 + k * 4, 7 - (k === 2), 6, 3.3, 4.6, yel[4]);
    }
    part(() => { path([[45, 31], [50, 31], [52, 34]], yel[2], 3); }, yel[0]);
    part(() => { rr(46, 51, 7, 8, 2, tube(46, 53, navy)); });
    rect(47, 58, 1, 2, yel[3]); rect(50, 58, 1, 2, yel[3]);
    // 頂上の丸灯
    part(() => { rr(25, 18, 16, 4, 1, tube(25, 41, white)); });
    const lamp = g > 0.66 ? R("#2a6fd0 #48a8f4 #7ed4ff #c4f0ff #fffefd") : g > 0.33 ? R("#1e4cac #2f7cd8 #52aef0 #96dcff #e8faff") : R("#14307a #1d4ca4 #2f74c8 #5aa4e4 #bfe4ff");
    part(() => { oval(33, 14, 7, 6, ball(31, 12, 9, 8, lamp)); });
    rect(29, 11, 2, 2, W);
    part(() => { rr(29, 6, 9, 3, 1, navy[2]); });
    if (g > 0.3) {
      const r = 10 + g * 4;
      for (const a of [3.14, 3.66, 4.25, 5.17, 5.76, 6.28]) {
        line(33 + Math.cos(a) * r, 14 + Math.sin(a) * r * 0.85, 33 + Math.cos(a) * (r + 1 + g * 3), 14 + Math.sin(a) * (r + 1 + g * 3) * 0.85, rgb("#4cb8ff"), g > 0.7 ? 2 : 1);
      }
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return marina_power_pedestal_16bit;
},
function(){
const submerged_ruin_steps_16bit = (() => {
  // 水底へ沈む古代石段　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 描き終えた画素を明るく（k>0）または指定色へ寄せる
  function lighten(x, y, k, to = W) {
    x = Math.round(x); y = Math.round(y);
    const i = y * N + x, v = main[i];
    if (!v || v === K) return;
    let o = 0xff000000;
    for (let s = 0; s < 24; s += 8) {
      const a = (v >>> s) & 255, b = (to >>> s) & 255;
      o |= Math.round(a + (b - a) * k) << s;
    }
    main[i] = o >>> 0;
  }

  const art = (t) => {
    const stone = R("#3c4258 #5c6478 #868e98 #b0b6b0 #dcdcc8");
    const deep = R("#0c2c4a #10486a #16688a #2492a4 #4cbcc0");
    const moss = R("#2c5a2c #4c8a34 #84b83c #bcdc5c");
    const surf = (x) => 30 + Math.round(1.2 * Math.sin(x * 0.32 - t * Math.PI / 12));
    // 水の塊
    part(() => {
      for (let x = 6; x <= 61; x++) for (let y = surf(x); y <= 61; y++) if (!(y > 58 && (x < 9 || x > 58))) px(x, y, vgrad(30, 61, [deep[4], deep[3], deep[2], deep[1], deep[0]]));
    }, rgb("#081a34"));
    // 左右の崩れた柱
    for (const c of [[9, 9, 9], [50, 14, 9]]) {
      part(() => { rect(c[0], c[1], c[2], 34 - c[1], tube(c[0], c[0] + c[2], stone)); }, rgb("#14243c"));
      part(() => { rr(c[0] - 1, c[1] - 3, c[2] + 2, 4, 1, stone[3]); });
      rect(c[0], c[1] - 3, c[2] - 2, 1, stone[4]);
      line(c[0] + 3, c[1] + 3, c[0] + 3, 30, stone[1]); line(c[0] + 6, c[1] + 3, c[0] + 6, 30, stone[1]);
    }
    // 手前へ下るほど広くなる石段
    for (let i = 0; i < 6; i++) {
      const y = 12 + i * 8, h = 11 + i * 3, x0 = 34 - h, w = h * 2;
      part(() => {
        poly([[x0 + 2, y], [x0 + w - 2, y], [x0 + w, y + 3], [x0, y + 3]], stone[i % 2 ? 3 : 4]);
        rect(x0, y + 4, w + 1, 4, vgrad(y + 4, y + 8, [stone[2], stone[1], stone[1]]));
      }, rgb("#14243c"));
      rect(x0 + 1, y + 3, w - 1, 1, W);
      rect(x0 + 1, y + 7, w - 1, 1, stone[0]);
      for (let x = x0 + 6 + (i % 2) * 5; x < x0 + w - 3; x += 11) { rect(x, y + 4, 1, 3, stone[0]); rect(x + 1, y + 4, 1, 3, stone[3]); }
    }
    // 彫刻の菱文様
    for (const x of [26, 34, 42]) { poly([[x, 24], [x + 2, 26], [x, 27], [x - 2, 26]], stone[0]); px(x, 25, stone[4]); }
    // 水に沈んだ部分を青緑に染め、網目の光を揺らす
    const caustic = (x, y) => Math.sin(x * 0.45 + Math.sin(y * 0.4 + t * Math.PI / 12) * 2) + Math.sin(y * 0.7 - t * Math.PI / 12 + Math.sin(x * 0.3) * 1.5);
    for (let x = 5; x <= 62; x++) for (let y = surf(x) + 1; y <= 61; y++) {
      const depth = (y - surf(x)) / 32;
      lighten(x, y, 0.38 + depth * 0.45, deep[y > 48 ? 1 : 2]);
      if (Math.abs(caustic(x, y)) < 0.22) lighten(x, y, 0.6 - depth * 0.3, rgb("#c8fff0"));
    }
    // 苔
    for (const m of [[12, 6, 5], [56, 11, 4], [24, 13, 3], [45, 21, 4], [17, 28, 3]]) {
      part(() => { oval(m[0], m[1], m[2], 2, ball(m[0] - 1, m[1] - 1, m[2] + 1, 3, moss)); oval(m[0] + 2, m[1] + 2, 1, 2, moss[1]); }, moss[0]);
      px(m[0] - 1, m[1] - 1, moss[3]);
    }
    for (let k = 0; k < 5; k++) { const x = 9 + k * 2; line(x, 7, x + wave(t, 24, k), 3 + (k % 2) * 2, moss[2 + (k % 2)]); }
    // 水面
    for (let x = 6; x <= 61; x++) {
      const y = surf(x);
      px(x, y, (x + t) % 12 < 7 ? W : deep[4]);
      if ((x + t * 2) % 16 < 8) px(x, y + 1, rgb("#c8fff0"));
    }
    // 小魚と泡
    const fx = 14 + Math.round(3 * wave(t, 48)), fy = 46 + Math.round(wave(t, 24));
    part(() => { oval(fx, fy, 4, 2, rgb("#ff9c32")); poly([[fx - 4, fy], [fx - 7, fy - 3], [fx - 7, fy + 3]], rgb("#ffcf6a")); });
    px(fx + 2, fy - 1, K); rect(fx - 1, fy - 1, 1, 3, W);
    for (let k = 0; k < 3; k++) { const q = ((t + k * 16) % 48) / 48; const x = 55 + Math.round(wave(t + k * 8, 16)), y = 58 - q * 24; px(x, y, W); px(x + 1, y - 1, deep[4]); }
    star(40, 7, 3 * pulse(t, 8, 14, 18, 26), W, deep[1]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return submerged_ruin_steps_16bit;
},
function(){
const bg_alpine_meadow_haystacks_16bit = (() => {
  // 干し草塚のアルプス丘　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function hash(a, b) {
    let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  const art = (t) => {
    const sky = R("#4a90e0 #6cb4f0 #94d0fa #c4e8ff");
    const hay = R("#7a4416 #b4741c #e0a42c #ffcc48 #ffe88a #fff6c0");
    const grass = R("#1e5a34 #2c8038 #48a83c #78c83c #b0e450");
    part(() => { rr(5, 8, 58, 53, 6, vgrad(8, 40, sky)); });
    const clip = (x, y, c) => { if (x >= 5 && x <= 62 && y <= 60 && !(y > 55 && (x < 5 + (y - 55) || x > 62 - (y - 55))) && !(y < 13 && (x < 5 + (13 - y) || x > 62 - (13 - y)))) px(x, y, c); };
    // 太陽
    oval(52, 16, 4, 4, rgb("#fff6b0")); oval(52, 16, 2, 2, W);
    // 流れる雲
    for (const c of [[0, 16, 1], [34, 22, 1]]) {
      const cx = 5 + ((c[0] + t * 68 / 48) % 68) - 5;
      for (const o of [[-5, 1, 3], [0, -1, 5], [6, 1, 3]]) {
        const ox = cx + o[0], oy = c[1] + o[1];
        for (let y = -o[2]; y <= Math.min(o[2], 2); y++) for (let x = -o[2]; x <= o[2]; x++) if (x * x + y * y <= o[2] * o[2] + 1) clip(Math.round(ox + x), Math.round(oy + y), y > 0 ? rgb("#d4e4fc") : W);
      }
    }
    // 雪峰
    function peak(ax, ay, half, c1, c2) {
      for (let y = ay; y <= 38; y++) {
        const w = Math.round((y - ay) * half / (38 - ay));
        for (let x = ax - w; x <= ax + w; x++) {
          const snow = y < ay + 8 + Math.round(2 * Math.sin(x * 0.9));
          clip(x, y, snow ? (x <= ax ? W : rgb("#b8ccee")) : (x <= ax ? c1 : c2));
        }
        clip(ax - w - 1, y, rgb("#34407a")); clip(ax + w + 1, y, rgb("#34407a"));
      }
    }
    peak(17, 17, 17, rgb("#7c8cc4"), rgb("#5a689e"));
    peak(39, 21, 16, rgb("#8c9cd0"), rgb("#64729e"));
    peak(56, 27, 11, rgb("#7c8cc4"), rgb("#5a689e"));
    // 斜面
    for (let x = 5; x <= 62; x++) {
      const a = Math.round(35 + 3 * Math.sin(x * 0.11 + 1.4)), b = Math.round(45 - 3 * Math.sin(x * 0.085));
      for (let y = a; y <= 60; y++) clip(x, y, pick([grass[2], grass[2], grass[1]], (y - a) / 18, x, y, 1));
      clip(x, a, grass[0]); clip(x, a + 1, grass[3]);
      for (let y = b; y <= 60; y++) clip(x, y, pick([grass[3], grass[3], grass[2], grass[1]], (y - b) / 20, x, y, 1));
      clip(x, b, grass[0]); clip(x, b + 1, grass[4]);
    }
    // 遠くの木
    for (const tr of [[9, 36], [13, 38], [58, 34]]) part(() => { poly([[tr[0], tr[1] - 7], [tr[0] + 3, tr[1]], [tr[0] - 3, tr[1]]], grass[1]); }, grass[0]);
    // 干し草塚
    for (const h of [[45, 45, 7, 14], [20, 56, 11, 23], [49, 57, 9, 18]]) {
      const x = h[0], y = h[1], w = h[2], ht = h[3];
      oval(x + 3, y, w + 1, 2, grass[0]);
      part(() => { poly([[x, y - ht], [x + w * 0.4, y - ht * 0.75], [x + w * 0.75, y - ht * 0.45], [x + w, y - 3], [x + w - 2, y], [x - w + 2, y], [x - w, y - 3], [x - w * 0.75, y - ht * 0.45], [x - w * 0.4, y - ht * 0.75]], ball(x - 2, y - ht * 0.55, w * 1.4, ht * 0.85, hay.slice(1))); }, hay[0]);
      for (let k = 0; k < ht; k++) {
        const u = hash(k, w), v = hash(k, w + 1);
        const yy = y - 2 - u * (ht - 5), half = w * (1 - (y - yy) / ht) * 0.85;
        const xx = x + (v - 0.5) * 2 * half;
        line(xx, yy, xx + (v - 0.5) * 3, yy + 2, hay[v < 0.5 ? 4 : 2]);
      }
      line(x, y - ht - 3, x, y - ht, hay[0]);
      px(x - 1, y - ht - 1, hay[3]); px(x + 1, y - ht - 2, hay[4]);
    }
    // 花と草穂の波
    for (let k = 0; k < 9; k++) {
      const x = [8, 33, 36, 30, 60, 38, 58, 11, 34][k], y = [48, 49, 55, 42, 46, 59, 58, 59, 52][k];
      px(x, y, k % 2 ? W : rgb("#ff8fb0")); px(x + 1, y, k % 2 ? rgb("#ffe45c") : rgb("#ffd0dc"));
    }
    for (let x = 8; x <= 59; x += 3) {
      const s = Math.round(1.5 * Math.sin(t * Math.PI / 12 - x * 0.35));
      const y = 60 - (x % 2);
      clip(x, y, grass[0]); clip(x, y - 1, grass[1]); clip(x + (s > 0 ? 1 : 0), y - 2, grass[3]); clip(x + s, y - 3, grass[4]); clip(x + s, y - 4, (x % 9 === 2) ? hay[4] : grass[4]);
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return bg_alpine_meadow_haystacks_16bit;
},
function(){
const person_bird_bander_ranger_16bit = (() => {
  // 野鳥を調べる森の観察員　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
    const khaki = R("#4c4424 #736a34 #9c9048 #c2b468 #e4d894");
    const vest = R("#2c3a28 #445a34 #62804a #8aa862");
    const skin = R("#a85c4c #dc8c6c #f6b894 #ffdcc0");
    const hair = R("#3a1c1c #6a3424 #98542c");
    const pants = R("#2c2440 #46405e #67607e");
    const boot = R("#3a2018 #6c3c24 #9c6034");
    const up = pulse(t, 6, 14, 34, 42);
    const by = Math.round(31 - 2 * up);
    const breath = t % 24 < 12 ? 0 : 1;
    // 脚と靴
    part(() => { rect(23, 48, 8, 10, tube(22, 32, pants)); });
    part(() => { rect(33, 48, 8, 10, tube(32, 42, pants)); });
    part(() => { rr(20, 56, 12, 6, 2, tube(20, 32, boot)); });
    part(() => { rr(32, 56, 12, 6, 2, tube(32, 44, boot)); });
    rect(22, 57, 8, 1, boot[2]); rect(34, 57, 8, 1, boot[2]);
    // 胴体
    part(() => { poly([[23, 33], [41, 33], [44, 40], [43, 50], [21, 50], [20, 40]], ball(27, 37, 22, 20, khaki)); });
    part(() => { poly([[23, 34], [29, 34], [30, 49], [21, 49], [21, 40]], tube(20, 31, vest)); });
    part(() => { poly([[35, 34], [41, 34], [43, 40], [43, 49], [34, 49]], tube(34, 45, vest)); });
    rect(23, 43, 5, 4, vest[1]); rect(23, 43, 5, 1, vest[3]); rect(36, 43, 5, 4, vest[1]); rect(36, 43, 5, 1, vest[3]);
    rect(21, 48, 23, 2, boot[1]); rect(30, 48, 4, 2, rgb("#ffcf6a"));
    // 手帳
    part(() => { rr(40, 45, 8, 10, 1, rgb("#c8503c")); });
    rect(42, 47, 4, 3, rgb("#fff0cc")); rect(41, 45, 1, 10, rgb("#8a2c2c")); line(46, 45, 46, 57, rgb("#ffe45c"));
    // 頭
    part(() => { oval(32, 25 + breath, 12, 11, ball(28, 22, 15, 14, skin)); });
    part(() => { poly([[19, 20], [26, 20], [22, 26], [23, 32], [19, 28]].map(q => [q[0], q[1] + breath]), hair[1]); poly([[45, 20], [38, 20], [42, 26], [41, 32], [45, 28]].map(q => [q[0], q[1] + breath]), hair[1]); });
    path([[20, 22], [21, 27]], hair[2]);
    rect(30, 34 + breath, 4, 1, K); rect(31, 35 + breath, 2, 1, skin[0]);
    rect(23, 31 + breath, 3, 2, rgb("#ff8a90")); rect(39, 31 + breath, 3, 2, rgb("#ff8a90"));
    // つば広帽
    part(() => { poly([[23, 17], [24, 9], [29, 6], [36, 6], [40, 9], [41, 17]].map(q => [q[0], q[1] + breath]), ball(28, 9, 14, 13, khaki)); });
    rect(24, 14 + breath, 17, 3, vest[1]); rect(24, 14 + breath, 17, 1, vest[3]);
    part(() => { poly([[12, 19], [18, 16], [46, 16], [53, 19], [46, 21], [18, 21]].map(q => [q[0], q[1] + breath]), vgrad(16, 22, [khaki[4], khaki[3], khaki[2], khaki[1]])); });
    // 腕
    part(() => { path([[22, 37], [16, 44 - up * 2], [21, by + 6]], tube(14, 26, khaki), 5); });
    part(() => { path([[42, 37], [48, 44 - up * 2], [43, by + 6]], tube(38, 50, khaki), 5); });
    // 双眼鏡
    const bino = R("#151222 #2c2844 #4c486c #7c78a0");
    part(() => { rr(22, by - 4, 9, 10, 3, tube(22, 31, bino)); rr(33, by - 4, 9, 10, 3, tube(33, 42, bino)); rect(30, by - 1, 4, 4, bino[2]); });
    for (const x of [26.5, 37.5]) {
      part(() => { oval(x, by + 2, 3.5, 3.5, rgb("#c8cfe0")); });
      oval(x, by + 2, 2.4, 2.4, rgb("#2a5a9c")); px(x - 1, by + 1, W); px(x, by + 1, rgb("#8fdcff")); px(x + 1, by + 3, rgb("#4f95c4"));
    }
    // 手
    part(() => { oval(21, by + 4, 2.5, 3, skin[2]); });
    part(() => { oval(43, by + 4, 2.5, 3, skin[2]); });
    // 肩の双葉
    const sw = Math.round(1.6 * wave(t, 16)) * (t > 6 && t < 44 ? 1 : 0);
    line(46, 36, 47 + sw, 31, rgb("#2f7a34"), 2);
    part(() => { oval(45 + sw, 29, 3, 2, rgb("#7ed048")); });
    part(() => { oval(51 + sw, 28, 3, 2, rgb("#a8e45c")); });
    px(44 + sw, 28, W);
    // 小鳥
    const bx = 55 + Math.round(2 * wave(t, 48)), yy = 11 + Math.round(2 * wave(t, 24));
    const flap = t % 8 < 4;
    part(() => { oval(bx, yy, 4, 3, ball(bx - 1, yy - 1, 5, 4, R("#1d4a9c #2c78d0 #52a8f0 #a4dcff"))); poly([[bx + 3, yy], [bx + 7, yy - 2], [bx + 6, yy + 2]], rgb("#2c78d0")); });
    part(() => { poly(flap ? [[bx - 1, yy - 1], [bx + 3, yy - 7], [bx + 4, yy - 1]] : [[bx - 1, yy], [bx + 3, yy + 5], [bx + 4, yy]], rgb("#2c78d0")); });
    rect(bx - 2, yy + 1, 4, 2, rgb("#ffd8a0")); px(bx - 2, yy - 1, K); rect(bx - 6, yy, 2, 2, rgb("#ffb02c"));
    // さえずり
    if (t % 24 < 14) { part(() => { rect(9, 10 - (t % 24 < 7 ? 0 : 1), 1, 5, rgb("#ffe45c")); oval(8, 14 - (t % 24 < 7 ? 0 : 1), 1.5, 1, rgb("#ffe45c")); rect(10, 10 - (t % 24 < 7 ? 0 : 1), 2, 2, rgb("#ffe45c")); }); }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return person_bird_bander_ranger_16bit;
},
function(){
const pachisi_cross_cloth_16bit = (() => {
  // パチーシの十字布盤　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }

  const art = (t) => {
    const red = R("#6a1226 #96202e #c2323a #e25248");
    const gold = R("#8a5214 #c8881c #f4bc34 #ffe47a");
    const wd = (cx, cy) => [cx, cy];
    // 布の厚みと房
    const cross = [[24, 12], [44, 12], [44, 27], [62, 27], [62, 45], [44, 45], [44, 58], [24, 58], [24, 45], [6, 45], [6, 27], [24, 27]];
    part(() => { poly(cross.map(q => [q[0], q[1] + 3]), red[0]); });
    part(() => { poly(cross, ball(26, 26, 52, 46, red.slice(1))); });
    for (let i = 0; i < cross.length; i++) {
      const a = cross[i], b = cross[(i + 1) % cross.length];
      const inset = (q) => [q[0] + Math.sign(34 - q[0]) * 2, q[1] + Math.sign(36 - q[1]) * 2];
      const p = inset(a), r = inset(b);
      if (i !== 2 && i !== 11) line(p[0], p[1], r[0], r[1], gold[2]);
    }
    // 升目
    for (const x of [30, 38]) { line(x, 15, x, 55, gold[1]); }
    for (const y of [32, 40]) { line(9, y, 59, y, gold[1]); }
    for (let y = 18; y <= 54; y += 6) if (y < 28 || y > 44) line(26, y, 42, y, gold[0]);
    for (let x = 12; x <= 56; x += 6) if (x < 24 || x > 44) line(x, 29, x, 43, gold[0]);
    part(() => { rect(26, 29, 17, 15, red[1]); }, gold[2]);
    part(() => { poly([[34, 30], [41, 36], [34, 42], [27, 36]], gold[2]); }, gold[0]);
    poly([[34, 33], [38, 36], [34, 39], [30, 36]], red[2]); oval(34, 36, 1, 1, gold[3]);
    for (const q of [[34, 17], [34, 52], [12, 36], [56, 36]]) {
      line(q[0] - 2, q[1] - 2, q[0] + 2, q[1] + 2, gold[3]); line(q[0] - 2, q[1] + 2, q[0] + 2, q[1] - 2, gold[3]); px(q[0], q[1], W);
    }
    for (const x of [8, 11, 57, 60]) { line(x, 49, x, 52, gold[2]); px(x, 53, gold[3]); }
    // 円錐の駒
    function pawn(x, y, ramp) {
      oval(x + 2, y, 5, 1.5, red[0]);
      part(() => { poly([[x - 2, y - 10], [x + 2, y - 10], [x + 5, y - 1], [x + 3, y + 1], [x - 3, y + 1], [x - 5, y - 1]], tube(x - 5, x + 5, ramp)); });
      rect(x - 3, y - 3, 7, 1, ramp[0]);
      part(() => { oval(x, y - 12, 3.5, 3.5, ball(x - 1, y - 13, 4.5, 4.5, ramp)); });
      px(x - 1, y - 14, W);
    }
    pawn(34, 22, R("#123e8c #2466cc #4c9cf0 #a4d8ff"));
    pawn(13, 34, R("#14582c #24903c #4cc450 #b0f08a"));
    pawn(55, 39, R("#9a5a0c #e09a14 #ffcc2c #fff098"));
    // 進む赤駒
    let step = 0, hop = 0;
    if (t >= 12 && t < 22) { const u = (t - 12) / 10; step = u; hop = Math.sin(u * Math.PI) * 7; }
    else if (t >= 22 && t < 36) step = 1;
    else if (t >= 36 && t < 46) { const u = (t - 36) / 10; step = 1 - u; hop = Math.sin(u * Math.PI) * 4; }
    pawn(Math.round(34 + 0 * step), Math.round(56 - 7 * step - hop), R("#8c0e30 #d8203c #ff5a58 #ffb0a0"));
    // 子安貝
    function cowrie(x, y, flip) {
      part(() => { oval(x, y, 4.5, 3, ball(x - 1, y - 1, 6, 4, R("#b09880 #dcc8ac #f6ead0 #fffefd"))); }, rgb("#4a2c2c"));
      if (flip) { line(x - 3, y, x + 3, y, rgb("#7a5040")); for (let i = -2; i <= 2; i += 2) { px(x + i, y - 1, rgb("#b08868")); px(x + i, y + 1, rgb("#b08868")); } }
      else { px(x - 1, y - 1, W); px(x + 2, y + 1, rgb("#c89c70")); }
    }
    let ch = 0;
    if (t >= 2 && t < 14) ch = Math.sin((t - 2) / 12 * Math.PI) * 11;
    else if (t >= 14 && t < 20) ch = Math.sin((t - 14) / 6 * Math.PI) * 3;
    oval(15, 56, 5 - ch / 4, 1.5, red[0]);
    cowrie(14, Math.round(54 - ch), ch > 5 && t % 4 < 2);
    cowrie(52, 54, true); cowrie(59, 51, false);
    star(10, 17, 4 * pulse(t, 20, 25, 28, 34), gold[3], gold[0]);
    star(56, 16, 3 * pulse(t, 38, 41, 43, 47), W, gold[0]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return pachisi_cross_cloth_16bit;
},
function(){
const electric_multi_cooker_16bit = (() => {
  // 電気マルチ調理鍋　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
    const steel = R("#4c5274 #7c84a4 #aab2cc #d8deec #fffefd");
    const bk = R("#14101e #2a2638 #47425c #6e688a");
    const jig = t % 4 < 2 && t % 24 < 20 ? 1 : 0;
    // 脚と取っ手
    part(() => { rr(16, 56, 9, 5, 2, bk[1]); rr(43, 56, 9, 5, 2, bk[1]); });
    part(() => { rr(6, 33, 9, 8, 3, htube(33, 41, bk)); rr(53, 33, 9, 8, 3, htube(33, 41, bk)); });
    // 胴
    part(() => { rr(11, 30, 46, 28, 7, tube(10, 58, steel)); });
    part(() => { rr(11, 51, 46, 7, 3, tube(10, 58, bk)); });
    part(() => { rr(10, 29, 48, 5, 2, tube(10, 58, bk)); });
    rect(15, 30, 20, 1, bk[3]);
    // 蓋
    part(() => { poly([[11, 28], [14, 23], [22, 19], [30, 18], [38, 18], [46, 19], [54, 23], [57, 28]], ball(26, 19, 34, 17, steel)); });
    path([[17, 25], [23, 21], [31, 20]], W);
    part(() => { rr(24, 16, 20, 5, 2, tube(24, 44, bk)); });
    // 蒸気弁
    part(() => { rr(39 + jig, 11, 8, 7, 2, tube(39, 47, R("#7a0e2c #c01e38 #f04448 #ff948c"))); });
    part(() => { rr(38 + jig, 9, 10, 3, 1, rgb("#f04448")); });
    rect(40 + jig, 9, 4, 1, rgb("#ffb8b0"));
    part(() => { rr(23, 13, 9, 4, 1, bk[2]); });
    rect(24, 14, 5, 1, bk[3]);
    // 操作パネル
    part(() => { rr(21, 36, 26, 14, 4, vgrad(36, 50, [bk[2], bk[1], bk[1], bk[0]])); });
    part(() => { rr(25, 38, 18, 4, 1, rgb("#1c4a5c")); });
    for (let i = 0; i < 6; i++) rect(27 + i * 2.5 | 0, 39, 1, 2, i <= (t / 8 | 0) ? rgb("#6ff0d8") : rgb("#2a6a78"));
    const on = t % 24 < 14;
    part(() => { oval(34, 46, 3.5, 3, ball(33, 45, 5, 4, on ? R("#1c5cc8 #2c8cf0 #6cc4ff #d4f4ff") : R("#14408c #1c64c4 #3c98e8 #98d4ff"))); });
    px(33, 45, W);
    rect(24, 45, 3, 2, steel[1]); rect(41, 45, 3, 2, steel[1]); px(25, 45, rgb("#ffcf6a")); px(42, 45, rgb("#4ce08a"));
    line(15, 36, 15, 49, W, 2);
    // 蒸気
    for (let k = 0; k < 3; k++) {
      const q = ((t + k * 8) % 24) / 24;
      const x = 45 + q * 9 + wave(t + k * 7, 12), y = 9 - q * 3 - Math.sin(q * 2) * 2;
      const r = q < 0.25 ? 1.5 : q < 0.7 ? 2.8 : 1.8;
      part(() => { oval(x, Math.max(6, y), r, r, rgb("#f4f8ff")); if (q > 0.2 && q < 0.75) oval(x - 2, Math.max(6, y) + 2, 2, 1.5, rgb("#f4f8ff")); }, rgb("#8c92b8"));
    }
    if (t % 24 < 16) { line(36, 10, 33, 7, rgb("#dce8ff")); line(50, 15, 54, 16, rgb("#dce8ff")); }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return electric_multi_cooker_16bit;
},
function(){
const alphabet_letter_stamps_16bit = (() => {
  // 木の文字はんこ収納箱　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }

  const art = (t) => {
    const wood = R("#5a2c18 #8a4a22 #b86c30 #da9446 #f6bc6c #ffdc9c");
    const knob = R("#6a3418 #a45c28 #d48c3c #f4b860 #ffe2a4");
    const rub = R("#7a1430 #b82040 #e8445a #ff8c90");
    // 開いたふた
    part(() => { poly([[11, 9], [57, 9], [59, 31], [9, 31]], vgrad(9, 31, [wood[2], wood[1], wood[1]])); });
    part(() => { poly([[14, 13], [54, 13], [55, 28], [13, 28]], wood[0]); });
    rect(12, 10, 44, 1, wood[4]); line(16, 16, 36, 16, wood[1]); line(30, 22, 50, 22, wood[1]);
    // 箱の内側
    part(() => { poly([[9, 31], [59, 31], [63, 47], [5, 47]], wood[1]); });
    rect(10, 32, 49, 2, wood[0]);
    for (const x of [21, 34, 47]) line(x, 32, x + (x - 34) / 6, 46, wood[3], 2);
    line(8, 39, 60, 39, wood[3], 2);
    function stamp(x, y, sc) {
      // 朱色の印面・木の台座・丸い持ち手
      part(() => { rect(x - 4, y - 3, 9, 3, rub[1]); });
      rect(x - 4, y - 3, 9, 1, rub[3]);
      part(() => { rr(x - 4, y - 10, 9, 7, 1, tube(x - 5, x + 5, wood.slice(1))); });
      rect(x - 3, y - 9, 6, 1, wood[5]);
      part(() => { rect(x - 1, y - 13, 3, 3, tube(x - 2, x + 2, knob)); oval(x, y - 16, 3.5 * sc, 3.5, ball(x - 1, y - 17, 4.5, 4.5, knob)); });
      px(x - 1, y - 18, W);
    }
    for (const x of [15, 28, 41, 53]) stamp(x, 40, 1);
    let lift = 0, squash = 0;
    if (t >= 6 && t < 28) lift = Math.round(Math.sin((t - 6) / 22 * Math.PI) * 13);
    else if (t >= 28 && t < 31) squash = 1;
    else if (t >= 31 && t < 36) lift = Math.round(Math.sin((t - 31) / 5 * Math.PI) * 2);
    for (const x of [15, 53]) stamp(x, 49, 1);
    if (lift > 2) oval(34, 46, 6 - lift / 5, 1.5, wood[0]);
    stamp(34, 49 - lift + squash, 1);
    if (lift > 8) { line(27, 45, 27, 41, rgb("#fff0cc")); line(41, 45, 41, 41, rgb("#fff0cc")); }
    // 手前の板
    part(() => { poly([[5, 47], [63, 47], [61, 60], [7, 60]], vgrad(47, 60, [wood[4], wood[3], wood[3], wood[2], wood[2]])); });
    rect(6, 47, 57, 2, wood[5]);
    for (const s of [[11, 52, 12], [38, 55, 16], [17, 57, 10], [49, 51, 8]]) line(s[0], s[1], s[0] + s[2], s[1], wood[1]);
    part(() => { rr(29, 51, 11, 6, 2, vgrad(51, 57, R("#fff098 #f4bc34 #c8881c"))); });
    rect(33, 53, 3, 2, K);
    for (const x of [8, 57]) { rect(x, 49, 3, 9, rgb("#c8881c")); rect(x, 49, 3, 1, rgb("#ffe47a")); px(x + 1, 52, K); px(x + 1, 55, K); }
    if (squash || (t >= 31 && t < 37)) { line(26, 46, 22, 44, W); line(42, 46, 46, 44, W); }
    star(46, 17, 3.5 * pulse(t, 14, 18, 22, 28), rgb("#ffe45c"));
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return alphabet_letter_stamps_16bit;
},
function(){
const apothecary_scale_counter_16bit = (() => {
  // 薬瓶の並ぶ調剤棚　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.4) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = W, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
    }, edge);
  }
  // 描き終えた画素を明るく（k>0）または指定色へ寄せる
  function lighten(x, y, k, to = W) {
    x = Math.round(x); y = Math.round(y);
    const i = y * N + x, v = main[i];
    if (!v || v === K) return;
    let o = 0xff000000;
    for (let s = 0; s < 24; s += 8) {
      const a = (v >>> s) & 255, b = (to >>> s) & 255;
      o |= Math.round(a + (b - a) * k) << s;
    }
    main[i] = o >>> 0;
  }

  const art = (t) => {
    const wood = R("#2a1418 #48222a #6c3830 #92543a #bc7a4a #dca468");
    const amber = R("#6a2a0c #a4500e #e0881c #ffc24c #ffe8a4");
    const blue = R("#14246c #2040a8 #3470dc #68b0f8 #c4e8ff");
    // 天飾り・本体・脚
    part(() => { rr(9, 6, 50, 6, 2, vgrad(6, 12, [wood[5], wood[4], wood[2]])); });
    part(() => { rect(12, 12, 44, 47, tube(8, 62, wood.slice(1, 5))); });
    part(() => { rr(12, 58, 7, 5, 2, wood[2]); rr(49, 58, 7, 5, 2, wood[2]); });
    part(() => { rect(10, 45, 48, 3, vgrad(45, 48, [wood[5], wood[3]])); });
    // ガラス扉の内側
    part(() => { rect(15, 15, 18, 28, rgb("#3c4660")); rect(36, 15, 18, 28, rgb("#3c4660")); }, wood[0]);
    for (const x0 of [15, 36]) { rect(x0, 15, 18, 2, rgb("#2a3048")); rect(x0, 27, 18, 2, wood[4]); rect(x0, 29, 18, 1, wood[1]); rect(x0, 41, 18, 2, wood[4]); }
    function bottle(x, base, w, h, ramp, label) {
      part(() => { rr(x, base - h, w, h, 2, tube(x, x + w - 1, ramp)); rect(x + Math.floor(w / 2) - 1, base - h - 2, 3, 2, ramp[2]); });
      rect(x + Math.floor(w / 2) - 1, base - h - 3, 3, 2, wood[5]);
      if (label) { rect(x + 1, base - Math.floor(h / 2) - 1, w - 2, 3, rgb("#fff0cc")); rect(x + 2, base - Math.floor(h / 2), w - 4, 1, rgb("#8c5a48")); }
      px(x + 1, base - h + 1, W); px(x + 1, base - h + 2, ramp[4]);
    }
    bottle(16, 27, 5, 8, amber, 1); bottle(22, 27, 5, 6, blue, 0); bottle(27, 27, 5, 8, amber, 1);
    bottle(37, 27, 5, 7, blue, 1); bottle(43, 27, 4, 9, amber, 0); bottle(48, 27, 5, 7, blue, 1);
    bottle(16, 41, 6, 9, blue, 1); bottle(23, 41, 8, 7, amber, 1);
    bottle(37, 41, 7, 7, amber, 1); bottle(45, 41, 4, 9, blue, 0); bottle(50, 41, 4, 6, amber, 0);
    // ガラスを横切る光
    const sweep = ((t / 48) * 84) | 0;
    for (const x0 of [15, 36]) for (let y = 15; y < 43; y++) for (let x = x0; x < x0 + 18; x++) {
      const d = x + (y - 15) * 0.6 - (sweep + 2);
      if (d >= 0 && d < 5) lighten(x, y, 0.55);
      else if (d >= 8 && d < 10) lighten(x, y, 0.35);
    }
    for (const x0 of [15, 36]) { line(x0 + 2, 22, x0 + 6, 18, rgb("#aebce0")); px(x0 + 2, 25, rgb("#aebce0")); }
    // 扉の桟とつまみ
    rect(33, 13, 3, 32, wood[3]); rect(34, 13, 1, 32, wood[1]);
    part(() => { oval(31, 33, 1, 1.5, rgb("#ffcf4c")); }); part(() => { oval(37, 33, 1, 1.5, rgb("#ffcf4c")); });
    rect(13, 13, 42, 1, wood[5]);
    // 引き出し
    for (const x of [15, 36]) {
      part(() => { rr(x, 49, 18, 8, 1, vgrad(49, 57, [wood[4], wood[3], wood[3], wood[2]])); }, wood[0]);
      rect(x + 1, 50, 16, 1, wood[5]);
      part(() => { rr(x + 6, 52, 7, 3, 1, rgb("#ffcf4c")); }, wood[0]);
      rect(x + 7, 52, 4, 1, rgb("#fff0a8"));
    }
    // 飾り彫り
    for (let x = 15; x < 55; x += 5) { rect(x, 9, 2, 2, wood[1]); px(x, 8, wood[5]); }
    star(Math.min(58, 14 + sweep), 14, 3.5 * pulse(t, 4, 10, 16, 24), W, amber[1]);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return apothecary_scale_counter_16bit;
},
function(){
const usb_midi_breath_pipe_16bit = (() => {
  // 電子ウインド演奏機　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  // 左上からの光。ramp は暗い順
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
    const sil = R("#3c4264 #666e92 #9aa2c0 #ced4e8 #fffefd");
    const bk = R("#100c1c #24203a #3e3a5c #625e86");
    const ax = 19, ay = 54, bx = 46, by = 13;
    const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, nx = -uy, ny = ux;
    const at = (s, o) => [ax + ux * s + nx * o, ay + uy * s + ny * o];
    const shade = (ramp, w) => (x, y) => { const o = ((x - ax) * nx + (y - ay) * ny) / w; return pick(ramp, Math.max(0, Math.cos((o + 0.45) * 1.2)), x, y, 0.4); };
    // USB ケーブル
    const sw = wave(t, 48);
    part(() => { path([[17, 56], [13, 60], [8, 59], [6, 53], [8, 47 + sw], [12, 43 + sw]], bk[2], 2); });
    part(() => { rr(10, 38 + Math.round(sw), 6, 6, 1, bk[1]); rect(11, 34 + Math.round(sw), 4, 4, sil[2]); });
    px(12, 35 + Math.round(sw), bk[0]); px(13, 36 + Math.round(sw), bk[0]);
    // 管
    part(() => { poly([at(-1, -4), at(4, -6), at(len - 3, -5), at(len - 3, 5), at(4, 6), at(-1, 4)], shade(sil, 6.5)); });
    part(() => { poly([at(-2, -4), at(4, -6.5), at(8, -6), at(8, 6), at(4, 6.5), at(-2, 4)], shade(bk, 6.5)); });
    part(() => { poly([at(len - 9, -6), at(len - 3, -5.5), at(len - 3, 5.5), at(len - 9, 6)], shade(bk, 6)); });
    // 吹き口
    part(() => { poly([at(len - 3, -3.5), at(len + 3, -3), [52, 7], [58, 7], [58, 11], [53, 11], at(len - 3, 3.5)], shade(sil, 4.5)); });
    part(() => { rr(55, 6, 8, 6, 2, vgrad(6, 12, [bk[3], bk[2], bk[1]])); });
    // 青い光ライン
    part(() => { poly([at(9, 0.5), at(len - 10, 0.5), at(len - 10, 3.5), at(9, 3.5)], rgb("#14305c")); }, bk[0]);
    for (let s = 9; s <= len - 10; s += 0.5) {
      const v = Math.sin((s - t * 1.5) * Math.PI / 9);
      const c = rgb(v > 0.75 ? "#e8feff" : v > 0.2 ? "#5ce8ff" : v > -0.4 ? "#2a9ce8" : "#1c5cb0");
      for (const o of [1, 2, 3]) { const q = at(s, o); px(q[0], q[1], c); }
    }
    // タッチキー
    for (let k = 0; k < 5; k++) {
      const q = at(11 + k * 6.8, -3.6), press = ((t / 6) | 0) % 5 === k;
      part(() => { oval(q[0], q[1], 2.6, 2.6, ball(q[0] - 1, q[1] - 1, 3.5, 3.5, press ? R("#1c70c8 #3cb4f4 #8ce8ff #e8feff") : sil.slice(1))); });
      px(q[0] - 1, q[1] - 1, W);
    }
    const th = at(16, 6.5);
    part(() => { oval(th[0], th[1], 2.5, 3, ball(th[0] - 1, th[1] - 1, 4, 4, bk)); });
    // 息と音符
    if (t % 24 < 16) { const q = (t % 24) / 16; part(() => { oval(59 - q * 2, 18 + q * 7, 2.2 - q, 2.2 - q, rgb("#d9f4ff")); }, rgb("#3f73b0")); }
    for (const n of [[17, 24, 0, "#4cd8ff"], [50, 47, 24, "#ff7ab0"], [31, 12, 36, "#ffd23c"]]) {
      const q = ((t + n[2]) % 48) / 48;
      if (q > 0.8) continue;
      const x = Math.round(n[0] + wave(t + n[2], 24) * 2), y = Math.round(n[1] - q * 8), c = rgb(n[3]);
      part(() => { oval(x, y, 2, 1.5, c); rect(x + 2, y - 6, 1, 6, c); rect(x + 3, y - 6, 2, 2, c); });
    }
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return usb_midi_breath_pipe_16bit;
},
function(){
const seismic_shake_table_16bit = (() => {
  // 耐震くらべ実験台　12fps・48コマ
  const N = 68;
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
  const K = rgb("#251728"), W = rgb("#fffefd");
  function R(s) { return s.split(" ").map(rgb); }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? 1 : 0;
    for (let y = by0 - e; y <= by1 + e; y++) {
      for (let x = bx0 - e; x <= bx1 + e; x++) {
        const i = y * N + x;
        if (temp[i]) main[i] = temp[i];
        else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.min(j, h - 1 - j);
      const cut = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) * (r - d - 0.5))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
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
      else if (w === 2) { const a = Math.round(x), b = Math.round(y); px(a, b, c); px(a + 1, b, c); px(a, b + 1, c); px(a + 1, b + 1, c); }
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const art = (t) => {
    const gray = R("#3a3e5a #5c6280 #848ca8 #b0b8d0 #e0e6f4");
    const wall = R("#8c94bc #bcc4e0 #e4e9f8 #fffefd");
    const shift = Math.round(3.5 * wave(t, 24));
    // 固定台
    part(() => { rr(7, 55, 54, 7, 2, vgrad(55, 62, [gray[3], gray[2], gray[1], gray[0]])); });
    for (const x of [12, 34, 55]) { rect(x, 58, 2, 2, rgb("#ffcf4c")); }
    // ばね
    for (const x of [15, 34, 53]) {
      const top = x + shift;
      for (let k = 0; k < 4; k++) {
        const u0 = k / 4, u1 = (k + 0.5) / 4, u2 = (k + 1) / 4;
        part(() => { path([[x - 4 + (top - x) * (1 - u0), 47 + 8 * u0], [x + 4 + (top - x) * (1 - u1), 47 + 8 * u1], [x - 4 + (top - x) * (1 - u2), 47 + 8 * u2]], rgb("#c8cfe0"), 1); }, gray[0]);
      }
    }
    // 振動台
    part(() => { rr(9 + shift, 43, 50, 6, 2, vgrad(43, 49, [gray[4], gray[3], gray[2], gray[1]])); });
    for (let x = 13; x < 56; x += 7) { rect(x + shift, 46, 3, 2, rgb("#ffcf4c")); rect(x + shift + 3, 46, 3, 2, K); }
    // 模型ビル
    function tower(x, w, h, amp, per, ph, roof) {
      const bend = amp * wave(t, per, ph);
      const off = (y) => shift + Math.round(bend * Math.pow((43 - y) / h, 2));
      part(() => {
        for (let y = 43 - h; y < 43; y++) { const o = off(y); for (let i = 0; i < w; i++) px(x + o + i, y, i < w - 4 ? (i < 2 ? wall[3] : wall[2]) : (i < w - 2 ? wall[1] : wall[0])); }
      });
      for (let y = 43 - h + 4; y < 38; y += 6) {
        const o = off(y + 1);
        for (let i = 2; i < w - 4; i += 4) { rect(x + o + i, y, 3, 3, rgb("#2c6cc0")); px(x + o + i, y, rgb("#a8e4ff")); px(x + o + i + 1, y, rgb("#6cbcf4")); }
        rect(x + o + w - 3, y, 2, 3, rgb("#1c4484"));
        rect(x + o, y + 4, w, 1, wall[1]);
      }
      rect(x + off(40) + Math.floor(w / 2) - 3, 39, 4, 4, rgb("#8a5030"));
      part(() => { rect(x - 1 + off(43 - h), 43 - h - 3, w + 2, 3, roof[1]); });
      rect(x + off(43 - h), 43 - h - 3, w - 2, 1, roof[2]);
      return off(43 - h);
    }
    const a = tower(15, 15, 31, 6, 24, -1.9, R("#8c1c34 #e0384c #ff8a86"));
    tower(38, 16, 18, 3, 12, 0.6, R("#1c6c54 #2cae7c #8ce8b0"));
    part(() => { rect(22 + a, 5, 1, 4, gray[4]); });
    part(() => { poly([[23 + a, 5], [28 + a, 6], [23 + a, 8]], rgb("#ffcf4c")); });
    // 揺れの矢印
    const c = rgb("#ff9c32");
    if (Math.abs(shift) > 1) {
      const s = Math.sign(shift);
      const x = s > 0 ? 58 : 9;
      part(() => { poly([[x, 33], [x + s * 4, 37], [x, 41]], c); });
      part(() => { rect(x - s * 2 - 1, 36, 3, 3, c); });
    }
    line(54, 14, 58, 11, c); line(56, 19, 60, 18, c);
  };

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return seismic_shake_table_16bit;
}
]);
