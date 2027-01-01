window.pixelBatch("9931-16bit",[
function(){
const street_coin_locker_16bit = (() => {
  // 駅のコインロッカー　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    for (const x of [10, 51]) part(() => rect(x, 61, 6, 5, cyl(x, x + 5, ["#35314e", "#55516e", "#8a87a8"])));
    part(() => poly([[57, 15], [65, 8], [65, 55], [57, 62]], grad(57, 14, 65, 50, ["#4c93c2", "#3a7cac", "#2c628e"])));
    part(() => poly([[7, 15], [57, 15], [65, 8], [15, 8]], grad(16, 7, 52, 18, ["#f0fbff", "#cdeefb", "#a8dcf2"])));
    part(() => rect(7, 15, 51, 47, "#4c93c2"));
    rect(7, 15, 51, 1, "#d8f4ff");
    const used = 1;
    const v = (1 - Math.cos(a * 3)) / 2;
    let n = 0;
    for (const y of [17, 40]) {
      for (const x of [9, 25, 41]) {
        part(() => rect(x, y, 15, 21, grad(x, y, x + 13, y + 21, ["#d2f1fd", "#aadff4", "#8fd0ee", "#79bee3", "#68add8"])), C("#2a5a86"));
        rect(x, y, 15, 1, "#eefbff"); rect(x, y + 1, 1, 19, "#dcf5ff");
        rect(x, y + 20, 15, 1, "#4586b6"); rect(x + 14, y + 1, 1, 19, "#5496c4");
        for (let j = 0; j < 3; j++) { rect(x + 3, y + 3 + j * 2, 6, 1, "#3d7cac"); rect(x + 4, y + 4 + j * 2, 6, 1, "#e4f8ff"); }
        rrect(x + 3, y + 10, 9, 5, 1, "#ffffff");
        for (let i = 0; i <= n % 3; i++) rect(x + 5 + i * 2 - (n % 3 === 2 ? 1 : 0), y + 12, 1, 2, "#2a4a74");
        ell(x + 10, y + 17, 2.2, 2.2, ball(x + 10, y + 17, 2.4, 2.4, ["#6a7196", "#b9c0da", "#ffffff"]));
        rect(x + 10, y + 16, 1, 3, "#2a2644");
        rect(x + 2, y + 17, 4, 2, "#3d7cac"); rect(x + 2, y + 19, 4, 1, "#d8f4ff");
        if (n !== used) { rect(x + 11, y + 3, 2, 2, "#3ee07c"); px(x + 11, y + 3, "#d0ffe0"); }
        n++;
      }
    }
    sheen(7, 8, 65, 61, t / 48 * 150 - 20, 9, 0.5);
    // 使用中ランプ
    rrect(34, 18, 6, 6, 2, "#5a1428");
    rect(35, 19, 4, 4, v > 0.6 ? "#ff5a62" : v > 0.25 ? "#f02c44" : "#b81830");
    px(35, 19, v > 0.6 ? "#ffffff" : "#ff9aa0");
    if (v > 0.6) {
      for (const q of [[33, 20], [33, 21], [40, 20], [40, 21], [36, 16], [37, 16], [36, 25], [37, 25]]) px(q[0], q[1], "#ff7078");
    }
    outline();
    const kx = 35, ky = 34, q = 0.6 * Math.sin(a * 2);
    const tx = kx + Math.sin(q) * 10, ty = ky + Math.cos(q) * 10;
    part(() => line(kx + 1, ky + 2, tx, ty - 3, "#dfe3f4"), K, true);
    part(() => {
      rect(kx - 3, ky - 3, 7, 6, "#ffd940");
      rect(kx + 4, ky - 1, 3, 2, "#e8ac18");
    }, K, true);
    rect(kx - 3, ky - 3, 7, 1, "#fff4b0");
    rect(kx - 3, ky + 2, 7, 1, "#c88a10");
    rect(kx - 1, ky - 1, 2, 2, "#5a3c08");
    const X = Math.round(tx), Y = Math.round(ty);
    part(() => poly([[X - 2, Y - 4], [X + 2, Y - 4], [X + 4, Y - 1], [X + 4, Y + 6], [X - 4, Y + 6], [X - 4, Y - 1]], cyl(X - 4, X + 4, ["#b8301c", "#e84c22", "#ff7a30", "#ffb468"])), K, true);
    rect(X - 1, Y - 3, 2, 2, "#3a1408");
    rect(X - 3, Y + 1, 7, 4, "#fff8ec");
    rect(X - 2, Y + 2, 2, 2, "#c0341c");
    rect(X + 1, Y + 2, 1, 2, "#c0341c");
    twinkle(t, 16, 14, 11, "#8fdcff");
    twinkle(t, 38, 58, 43, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_coin_locker_16bit;
},
function(){
const street_park_fountain_16bit = (() => {
  // 公園の丸い噴水　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const ST = ["#7c80a0", "#9ca0ba", "#bfc2d6", "#dcdfec", "#f6f7fc"];
    const cx = 35.5;
    part(() => {
      const wall = cyl(5, 66, ST);
      for (let x = 5; x <= 66; x++) {
        const u = (x - cx) / 31;
        if (Math.abs(u) > 1) continue;
        const s = Math.sqrt(1 - u * u), rim = Math.round(46 + 9.5 * s), low = rim + 9;
        for (let y = 46; y <= low; y++) {
          const joint = y > rim && ((x + (y > rim + 4 ? 5 : 0)) % 10 === 0 || y === rim + 4);
          px(x, y, y >= low - 1 ? "#73779a" : joint ? "#868aa8" : wall);
        }
      }
    });
    part(() => ell(cx, 46, 30.5, 10, grad(14, 36, 54, 58, ST.slice().reverse())));
    const inWater = (x, y) => ((x - cx) / 26) ** 2 + ((y - 46.5) / 7.2) ** 2 <= 1;
    part(() => ell(cx, 46.5, 26, 7.2, grad(0, 39, 0, 54, ["#1c5cae", "#2474c8", "#3292dc", "#4cb0ec", "#72cdf6"])), C("#5a5e86"));
    const ends = [[10, 45], [61, 45], [20, 50], [51, 50]];
    ends.forEach((e, k) => {
      const r = 2 + ((t + k * 5) % 12) * 0.5;
      for (let q = 0; q < 6.28; q += 0.2) {
        const x = Math.round(e[0] + Math.cos(q) * r * 1.4), y = Math.round(e[1] + Math.sin(q) * r * 0.55);
        if (inWater(x, y)) px(x, y, r < 5 ? "#c4efff" : "#7fd0f8");
      }
    });
    part(() => ell(cx, 48, 8, 2.6, grad(28, 45, 43, 51, ST.slice().reverse())));
    part(() => rect(32, 35, 8, 13, cyl(32, 39, ST)));
    rect(32, 41, 8, 1, "#8c90ae");
    part(() => poly([[26, 33], [45, 33], [41, 37], [30, 37]], cyl(26, 45, ST)));
    part(() => ell(cx, 33, 9.5, 2.6, grad(28, 30, 43, 36, ST.slice().reverse())));
    ell(cx, 33, 7, 1.4, "#4cb0ec");
    outline();
    const edge = C("#1a5a9e");
    const jet = (p0, p1, p2) => part(() => {
      for (let i = 0; i <= 44; i++) {
        const u = i / 44, v = 1 - u;
        const x = v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0];
        const y = v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1];
        const ph = (((i - t * 2) % 8) + 8) % 8;
        if (u > 0.78 && ph > 5) continue;
        const c = ph < 2 ? "#f2feff" : ph < 5 ? "#9ce2ff" : "#4cb8f2";
        px(x, y, c);
        if (u < 0.82) { px(x + 1, y, c); px(x, y + 1, "#4cb8f2"); }
      }
    }, edge, true);
    jet([33, 32], [17, 5], [9, 45]);
    jet([37, 32], [53, 5], [61, 45]);
    part(() => {
      for (let y = 10; y <= 32; y++) {
        const ph = (y + t) % 6, c = ph < 2 ? "#f2feff" : ph < 4 ? "#9ce2ff" : "#4cb8f2";
        const w = y < 14 ? 1 : y > 28 ? 2 : 1;
        for (let x = 35 - w + 1; x <= 35 + w; x++) px(x, y, c);
      }
      ell(cx, 10 + (t % 6 < 3 ? 0 : 1), 3.4, 2.4, "#c8f2ff");
      px(34, 9, "#ffffff"); px(35, 9, "#ffffff");
    }, edge, true);
    jet([34, 33], [24, 17], [20, 49]);
    jet([36, 33], [46, 17], [51, 49]);
    for (let k = 0; k < 6; k++) {
      const p = ((t + k * 4) % 24) / 24, s = k % 2 ? 1 : -1;
      const x = cx + s * (3 + p * (5 + (k % 3) * 3)), y = 10 - 11 * p + 25 * p * p;
      part(() => { px(x, y, "#e8fbff"); px(x, y + 1, "#6cc8f6"); }, edge, true);
    }
    ends.forEach((e, k) => {
      const q = (t + k * 3) % 8, h = Math.round(3.5 * Math.sin((q + 0.5) / 8 * Math.PI)), d = 1 + q * 0.6;
      part(() => { ell(e[0], e[1] + 1, 2.4, 1, "#e8fbff"); px(e[0] - d, e[1] - h, "#c4efff"); px(e[0] + d, e[1] - h, "#c4efff"); px(e[0], e[1] - h - 1, "#ffffff"); }, edge, true);
    });
    twinkle(t, 10, 53, 12, "#8fdcff");
    twinkle(t, 32, 17, 13, "#8fdcff");
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_park_fountain_16bit;
},
function(){
const street_road_sign_stop_16bit = (() => {
  // 赤い八角標識　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const S = ["#4f567a", "#7b83a6", "#adb5d2", "#e2e6f5", "#ffffff"];
    part(() => ell(35.5, 62, 13, 3.6, grad(26, 58, 45, 66, ["#dcdfea", "#b4b8cc", "#8a8fa8", "#686d8a"])));
    part(() => rect(32, 44, 8, 19, cyl(32, 39, S)));
    part(() => rrect(30, 58, 12, 4, 1, cyl(30, 41, S)));
    px(32, 60, "#3a3558"); px(39, 60, "#3a3558");
    const oct = (cx, cy, r, c) => {
      const p = [];
      for (let k = 0; k < 8; k++) {
        const q = (k + 0.5) * Math.PI / 4;
        p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]);
      }
      poly(p, c);
    };
    part(() => oct(37, 28.5, 23.2, grad(20, 10, 55, 48, ["#b8bdd6", "#8087aa", "#5c6288"])));
    part(() => oct(35, 27, 23.2, grad(20, 10, 50, 46, ["#ffffff", "#ffffff", "#f1f2fa", "#d6d9ea"])));
    oct(35, 27, 19.6, "#8e0c24");
    oct(35, 27, 18.4, "#ff8078");
    oct(35.5, 27.5, 17.8, grad(23, 13, 49, 42, ["#ff5a58", "#f23a46", "#e22437", "#cb182f", "#ab0f29"]));
    for (const y of [13, 40]) {
      rect(34, y, 3, 3, "#7a0a1e");
      rect(34, y, 2, 2, "#e4e7f4");
      px(34, y, "#ffffff");
    }
    for (let i = 0; i < 7; i++) { px(22 + i, 23 - i, "#ff9a90"); px(23 + i, 23 - i, "#ff9a90"); }
    px(21, 26, "#ff9a90"); px(21, 27, "#ff9a90");
    sheen(11, 5, 60, 50, t / 48 * 140 - 20, 10, 0.55);
    for (const g of [[22, -1], [26, 1], [45, -1], [49, 1]]) {
      const s = Math.round(Math.sin(a * 2 + g[0]));
      part(() => {
        line(g[0], 64, g[0] + g[1] + s, 57, "#49b45c");
        line(g[0] + 1, 64, g[0] + g[1] * 3 + s, 59, "#2f8a48");
        line(g[0] - 1, 64, g[0] - g[1] * 2 + s, 60, "#7cd46c");
      }, K);
    }
    part(() => { for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(48 + d[0], 61 + d[1], "#ffffff"); px(48, 61, "#ffd21f"); });
    outline();
    twinkle(t, 12, 19, 11);
    twinkle(t, 30, 54, 40);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_road_sign_stop_16bit;
},
function(){
const street_mailbox_home_16bit = (() => {
  // 家の赤い郵便受け　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const W = ["#9d99b4", "#c4c1d6", "#e6e4f1", "#fbfaff", "#ffffff"];
    part(() => rect(30, 43, 10, 22, cyl(30, 39, W)));
    line(33, 47, 33, 56, "#b5b1c8"); line(36, 52, 36, 62, "#b5b1c8"); ell(35, 59, 1, 1.5, "#a8a4bc");
    part(() => poly([[19, 44], [30, 44], [30, 55]], grad(20, 44, 30, 55, ["#ffffff", "#d9d6e8", "#b5b1c8"])));
    part(() => {
      for (let x = 18; x <= 62; x++) {
        const end = x > 52 ? 10.4 - Math.sqrt(Math.max(0, 108 - (x - 52) ** 2)) : 0;
        const top = 16 + Math.round(Math.max(0, end));
        for (let y = top; y <= 44; y++) {
          const d = y - top;
          px(x, y, d === 0 ? "#ff8278" : d < 3 ? "#ffaaa0" : d < 6 ? "#ff5a58" : y < 29 ? "#e62e3e" : y < 40 ? "#c81e36" : "#99122e");
        }
      }
    });
    rect(29, 29, 32, 1, "#a8142e"); rect(29, 30, 32, 1, "#ee4a50");
    for (const x of [34, 56]) for (const y of [34, 40]) { px(x, y, "#ffb0a8"); px(x + 1, y + 1, "#7a0c24"); }
    const arch = (r, low, c) => {
      for (let x = Math.ceil(18 - r); x <= 18 + r; x++) {
        const top = 27 - Math.sqrt(Math.max(0, r * r - (x - 18) ** 2));
        for (let y = Math.round(top); y <= low; y++) px(x, y, c);
      }
    };
    part(() => arch(10.8, 44, "#ff6a64"));
    arch(8.6, 42, "#ff8e86");
    arch(7.6, 41, grad(12, 20, 24, 42, ["#2a0410", "#3e0818", "#5a0e22", "#7a1630"]));
    part(() => ell(18, 18.6, 2.2, 2, ball(18, 18.6, 2.4, 2.2, ["#a86a08", "#f0b418", "#ffe15a", "#fff8c8"])), C("#7a0c24"));
    // 口から覗く封筒
    const s = 0.07 * Math.sin(a * 2), cs = Math.cos(-0.36 + s), sn = Math.sin(-0.36 + s);
    const E = (u, v) => [16.5 + u * cs - v * sn, 33.5 + u * sn + v * cs];
    part(() => poly([E(-9.5, -6), E(9, -6), E(9, 6), E(-9.5, 6)], grad(8, 27, 24, 43, ["#ffffff", "#ffffff", "#eef0fb", "#ccd1e8"])));
    const m = E(-0.5, 1);
    for (const q of [E(-9, -5.5), E(8.5, -5.5)]) line(q[0], q[1], m[0], m[1], "#98a0c6");
    rect(Math.round(m[0]) - 1, Math.round(m[1]) - 1, 3, 3, "#ff5c86");
    const st = E(-6, 3);
    rect(Math.round(st[0]) - 1, Math.round(st[1]) - 1, 3, 3, "#3f86ee");
    part(() => { for (let x = 11; x <= 25; x++) { const y = 33.5 + Math.sqrt(Math.max(0, 74 - (x - 18) ** 2)); rect(x, Math.round(y), 1, 2, "#c41e36"); } }, null);
    sheen(8, 16, 62, 44, t / 48 * 140 - 10, 7, 0.4);
    for (const g of [[23, -1], [27, 1], [43, -1], [47, 1]]) {
      const q = Math.round(Math.sin(a * 2 + g[0]));
      part(() => {
        line(g[0], 65, g[0] + g[1] + q, 58, "#49b45c");
        line(g[0] + 1, 65, g[0] + g[1] * 3 + q, 60, "#2f8a48");
        line(g[0] - 1, 65, g[0] - g[1] * 2 + q, 61, "#7cd46c");
      });
    }
    part(() => { for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px(46 + d[0], 60 + d[1], "#ffffff"); px(46, 60, "#ffd21f"); });
    outline();
    // 旗
    const ease = u => u * u * (3 - 2 * u);
    let up = 0;
    if (t >= 6 && t < 16) up = ease((t - 6) / 10) * 1.08;
    else if (t >= 16 && t < 22) up = 1.08 - 0.08 * ease((t - 16) / 6);
    else if (t >= 22 && t < 36) up = 1;
    else if (t >= 36 && t < 46) up = 1 - ease((t - 36) / 10);
    const q = up * Math.PI / 2, ux = Math.cos(q), uy = -Math.sin(q);
    const ox = 42, oy = 34;
    const P = (l, w) => [ox + ux * l - uy * w, oy + uy * l + ux * w];
    part(() => line(ox, oy, ox + ux * 22, oy + uy * 22, "#e8ebf8", 2), K, true);
    const wave = up > 0.9 ? Math.sin(a * 6) : 0;
    part(() => poly([P(23, 0), P(23 + wave, 11), P(15 + wave, 11), P(14, 0)], "#ff2436"), K, true);
    part(() => poly([P(22, 2), P(22 + wave, 9), P(19 + wave, 9), P(19, 2)], "#ff8c8c"), null);
    part(() => ell(ox, oy, 2.6, 2.6, ball(ox, oy, 3, 3, ["#a86a08", "#f0b418", "#ffe15a", "#fff8c8"])), K, true);
    twinkle(t, 18, 60, 11);
    twinkle(t, 40, 9, 16);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_mailbox_home_16bit;
},
function(){
const street_trash_park_16bit = (() => {
  // 公園のくずかご　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const G = ["#0e3527", "#154a36", "#1e6346", "#2a7c55", "#3b9766", "#5cb47a"];
    part(() => rrect(18, 56, 36, 9, 3, cyl(18, 53, G.slice(0, 4))));
    part(() => rect(17, 27, 38, 31, cyl(17, 54, G)));
    for (const x of [22, 27, 44, 49]) { rect(x, 31, 1, 24, "#124030"); rect(x + 1, 31, 1, 24, x < 35 ? "#5cb47a" : "#2a7c55"); }
    rect(17, 31, 38, 1, "#124030"); rect(17, 54, 38, 1, "#124030"); rect(17, 55, 38, 2, cyl(17, 54, G.slice(2)));
    part(() => {
      const dome = ball(35.5, 25, 22, 19, G, 0.8);
      for (let x = 15; x <= 56; x++) {
        const u = (x - 35.5) / 20.8;
        for (let y = Math.round(25 - 18 * Math.sqrt(Math.max(0, 1 - u * u))); y <= 25; y++) px(x, y, dome);
      }
    });
    part(() => rrect(14, 24, 44, 6, 3, cyl(14, 57, G.slice(1))));
    rect(18, 25, 22, 1, "#8fd8a0");
    part(() => ell(35.5, 17, 11.5, 6, grad(26, 11, 44, 23, ["#154a36", "#2a7c55", "#5cb47a", "#8fd8a0"])), C("#0e3527"));
    ell(35.5, 17.5, 9.5, 4.6, "#081710");
    ell(35.5, 19, 7, 2.4, "#102c20");
    // 葉のマーク
    part(() => ell(35.5, 43, 9, 9, ball(35.5, 43, 11, 11, ["#b9dcae", "#d4efc8", "#ecfae2", "#fbfff4"])), C("#0e3527"));
    for (let y = 36; y <= 50; y++) {
      for (let x = 29; x <= 43; x++) {
        const u = ((x - 36) - (y - 42)) * 0.707, w = ((x - 36) + (y - 42)) * 0.707;
        if (Math.abs(u) <= 7 && Math.abs(w) <= 4.4 * (1 - (u / 7.2) ** 2)) px(x, y, w < 0 ? "#6ac84c" : "#3da040");
      }
    }
    line(30, 48, 40, 38, "#1f6a30");
    line(34, 44, 34, 40, "#1f6a30"); line(36, 42, 40, 42, "#1f6a30");
    // 木漏れ日
    [[23, 36, 5, 3.4], [47, 47, 4.4, 3], [29, 53, 3.6, 2.4], [45, 14, 5, 3], [25, 17, 3, 2], [48, 34, 3, 2.4]].forEach((s, k) => {
      const x0 = s[0] + 4 * Math.sin(a + k * 1.9), y0 = s[1] + 2.6 * Math.cos(a + k * 1.3);
      for (let y = 8; y <= 62; y++) {
        for (let x = 15; x <= 57; x++) {
          const d = ((x - x0) / s[2]) ** 2 + ((y - y0) / s[3]) ** 2, i = y * N + x;
          if (d <= 1 && main[i] && main[i] !== K) {
            const k = d < 0.4 ? 0.34 : 0.18, v = main[i], r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
            main[i] = (0xff000000 | ((b + (110 - b) * k) << 16) | ((g + (250 - g) * k) << 8) | (r + (225 - r) * k)) >>> 0;
          }
        }
      }
    });
    for (const g of [[14, -1], [58, 1]]) {
      const q = Math.round(Math.sin(a * 2 + g[0]));
      part(() => {
        line(g[0], 65, g[0] + g[1] + q, 57, "#6ac84c");
        line(g[0] + 1, 65, g[0] + g[1] * 3 + q, 60, "#3da040");
        line(g[0] - 1, 65, g[0] - g[1] * 2 + q, 61, "#9ce070");
      });
    }
    outline();
    const leaf = (x, y, q, c, d) => {
      const ux = Math.cos(q), uy = Math.sin(q);
      part(() => poly([[x - ux * 4, y - uy * 4], [x - uy * 2.4, y + ux * 2.4], [x + ux * 4, y + uy * 4], [x + uy * 2.4, y - ux * 2.4]], c), K, true);
      line(x - ux * 3, y - uy * 3, x + ux * 2, y + uy * 2, d);
    };
    const fall = (t / 48), other = ((t + 24) % 48) / 48;
    leaf(61 + 2 * Math.sin(a * 3), 8 + fall * 47, 0.7 * Math.sin(a * 3 + 1.2), "#b6e04a", "#5a9a28");
    leaf(10 + 2 * Math.sin(a * 2), 7 + other * 45, 0.8 * Math.cos(a * 4) + 0.5, "#ffc040", "#c06a10");
    twinkle(t, 8, 19, 22);
    twinkle(t, 32, 51, 20);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_trash_park_16bit;
},
function(){
const street_solar_lamp_16bit = (() => {
  // ソーラー街路灯　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  // 空いている画素だけに描く（背後の光や波紋）
  function under(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 5 && y >= 5 && x <= N - 6 && y <= N - 6 && !main[y * N + x]) main[y * N + x] = C(c);
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const S = ["#5a6186", "#868eb0", "#b4bbd8", "#e0e4f4", "#ffffff"];
    const v = (1 - Math.cos(a * 2)) / 2;
    part(() => ell(35.5, 63, 13, 3, grad(25, 59, 46, 67, S.slice().reverse())));
    part(() => rrect(30, 55, 12, 9, 3, cyl(30, 41, S)));
    part(() => rect(33, 43, 6, 13, cyl(33, 38, S)));
    part(() => rect(32, 48, 8, 3, cyl(32, 39, S)));
    part(() => rect(33, 17, 6, 9, cyl(33, 38, S)));
    // ソーラーパネル
    part(() => poly([[11, 19], [53, 19], [53, 22], [11, 22]], "#868eb0"));
    part(() => poly([[53, 19], [61, 6], [61, 9], [53, 22]], "#5a6186"));
    part(() => poly([[19, 6], [61, 6], [53, 19], [11, 19]], "#dfe3f4"));
    poly([[20, 8], [58, 8], [52, 17], [14, 17]], grad(20, 8, 50, 20, ["#5aa6f4", "#3a84e0", "#2866c6", "#1c4ca4", "#163a86"]));
    for (let k = 1; k < 5; k++) line(20 + k * 7.6, 8, 14 + k * 7.6, 17, "#a8d4ff");
    line(17, 12, 55, 12, "#a8d4ff");
    sheen(14, 8, 58, 17, t / 48 * 90 + 2, 6, 0.6);
    // LED ライト
    const ramp = v > 0.55 ? ["#f8b030", "#ffd45c", "#ffec9c", "#fff9d8", "#ffffff"] : ["#e08a24", "#f8b440", "#ffd66c", "#ffeaa4", "#fff8dc"];
    part(() => ell(35.5, 34, 9.5, 8.8, ball(35.5, 33, 11, 10, ramp, 0.8)));
    ell(33, 33, 2.4, 2, "#ffffff");
    part(() => poly([[29, 23], [42, 23], [47, 29], [24, 29]], cyl(24, 47, S)));
    rect(26, 28, 20, 1, "#5a6186");
    part(() => rrect(30, 41, 12, 4, 1, cyl(30, 41, S)));
    for (const g of [[23, -1], [27, 1], [44, -1], [48, 1]]) {
      const q = Math.round(Math.sin(a + g[0]));
      part(() => {
        line(g[0], 65, g[0] + g[1] + q, 59, "#49b45c");
        line(g[0] + 1, 65, g[0] + g[1] * 3 + q, 61, "#2f8a48");
      });
    }
    outline();
    for (let y = 20; y <= 54; y++) {
      for (let x = 12; x <= 59; x++) {
        const d = Math.hypot(x - 35.5, y - 35);
        if (d < 12 + v) under(x, y, (x + y) % 2 ? "#fff3a8" : "#ffd84a");
        else if (d < 14 + 3 * v && (x + y) % 2 === 0) under(x, y, "#ffc02e");
      }
    }
    for (const q of [0.08, 0.6, Math.PI - 0.6, Math.PI - 0.08, -0.34, Math.PI + 0.34]) {
      for (let r = 17 + v; r <= 19 + 6 * v; r += 0.5) {
        const x = 35.5 + Math.cos(q) * r, y = 35 + Math.sin(q) * r;
        under(x, y, "#ffc52e"); under(x, y + 1, "#f0941a");
      }
    }
    // 光の粒がふわりと昇る
    for (let k = 0; k < 4; k++) {
      const p = (t + k * 12) % 48;
      const x = Math.round([15, 55, 20, 51][k] + 2 * Math.sin(a * 2 + k)), y = Math.round(52 - p * 0.5);
      part(() => { px(x, y, "#fffbe0"); if (p > 8 && p < 38) { px(x - 1, y, "#ffd84a"); px(x + 1, y, "#ffd84a"); px(x, y - 1, "#ffd84a"); px(x, y + 1, "#ffd84a"); } }, C("#b8721c"), true);
    }
    twinkle(t, 6, 55, 9, "#8fdcff");
    twinkle(t, 26, 15, 30);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return street_solar_lamp_16bit;
},
function(){
const deco_christmas_wreath_16bit = (() => {
  // 赤い実のリース　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const cx = 35.5, cy = 38;
    const R = ["#7c0c24", "#b0142e", "#e0263a", "#ff5058", "#ff9a94"];
    const GOLD = ["#8a5204", "#c88410", "#f4b820", "#ffdc4c", "#fff4b8"];
    const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    part(() => {
      for (let y = 12; y <= 64; y++) {
        for (let x = 9; x <= 62; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d <= 25.5 && d >= 14) px(x, y, (x * 3 + y) % 7 < 3 ? "#123c30" : "#1a5038");
        }
      }
    });
    const G = ["#1c5c3e", "#257648", "#329252", "#4cb060", "#7ed074"];
    for (let i = 0; i < 250; i++) {
      const q = i * 2.39996 + hash(i) * 0.2, r = 15.2 + hash(i + 900) * 10;
      const x = cx + Math.cos(q) * r, y = cy + Math.sin(q) * r;
      const dir = q + Math.PI / 2 + (hash(i + 1700) - 0.5) * 2;
      const len = 2.6 + hash(i + 2600) * 2.4;
      const lit = (-Math.cos(q) * 0.5 - Math.sin(q) * 0.7) * 0.45 + 0.5 + (hash(i + 3100) - 0.5) * 0.6 + (i > 180 ? 0.16 : -0.1);
      line(x, y, x + Math.cos(dir) * len, y + Math.sin(dir) * len, G[Math.max(0, Math.min(4, Math.floor(lit * 5)))]);
    }
    for (const q of [2.75, 0.4, 3.75, 5.75, 1.45]) {
      const x = cx + Math.cos(q) * 20.5, y = cy + Math.sin(q) * 20.5;
      for (const o of [[-2, -1], [2.5, -0.5], [0, 2.8]]) {
        part(() => ell(x + o[0], y + o[1], 2.3, 2.3, ball(x + o[0], y + o[1], 2.5, 2.5, R)));
        px(x + o[0] - 1, y + o[1] - 1, "#ffd8d4");
      }
    }
    sheen(6, 8, 65, 66, t / 48 * 150 - 20, 6, 0.28);
    // 鈴
    const bell = (ax, len, ph) => {
      const q = 0.24 * Math.sin(a * 2 + ph);
      const x = ax + Math.sin(q) * len, y = 14 + Math.cos(q) * len;
      part(() => line(ax, 14, x, y - 4, "#e0263a"));
      part(() => {
        ell(x, y - 1, 3.4, 3.4, cyl(x - 5, x + 5, GOLD));
        poly([[x - 3.4, y - 1], [x + 3.4, y - 1], [x + 5, y + 4], [x - 5, y + 4]], cyl(x - 5, x + 5, GOLD));
      });
      part(() => rrect(Math.round(x) - 5, Math.round(y) + 3, 11, 3, 1, cyl(x - 5, x + 5, GOLD)), C("#6a3c04"));
      part(() => ell(x - q * 9, y + 7, 1.6, 1.6, "#e0a014"));
      px(x - 2, y - 2, "#ffffff"); px(x - 2, y - 1, "#fffbe0");
    };
    bell(31, 15, 0);
    bell(40, 21, 1.4);
    // リボン
    for (const s of [-1, 1]) {
      const X = d => 35.5 + s * d;
      part(() => poly([[X(0.5), 14], [X(5), 16], [X(11), 26], [X(7.5), 25], [X(6), 28], [X(0.5), 17]], grad(0, 14, 0, 28, [R[3], R[2], R[1]])));
      part(() => poly([[X(1), 11], [X(8), 6], [X(14), 7], [X(14), 14], [X(9), 17], [X(2), 15]], grad(X(3), 6, X(12), 18, [R[3], R[3], R[2], R[1]])));
      poly([[X(4), 12], [X(10), 9], [X(11), 13], [X(5), 13]], R[0]);
      line(X(6), 8, X(11), 8, R[4]);
    }
    part(() => rrect(32, 10, 8, 8, 3, ball(35.5, 13, 5, 5, R)));
    px(34, 12, "#ffd8d4"); px(34, 11, "#ff9a94");
    outline();
    if (Math.abs(Math.sin(a * 2)) > 0.85) {
      const s = Math.sin(a * 2) > 0 ? 1 : -1;
      const x = s > 0 ? 49 : 23;
      part(() => { line(x, 30, x + s, 28, "#ffe15a"); line(x + s, 34, x + s * 2, 34, "#ffe15a"); }, K);
    }
    twinkle(t, 2, 13, 24);
    twinkle(t, 14, 55, 53);
    twinkle(t, 26, 18, 55);
    twinkle(t, 38, 56, 22);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_christmas_wreath_16bit;
},
function(){
const deco_paper_star_gold_16bit = (() => {
  // 立体金の星飾り　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const GOLD = ["#b26406", "#d4850c", "#eea416", "#fdc128", "#ffda50", "#ffee90"];
    const th = 0.14 * Math.sin(a), sq = 0.92 + 0.08 * Math.cos(a * 2);
    const cx = 35.5 + Math.sin(th) * 33, cy = 8 + Math.cos(th) * 33;
    const pt = (i, r) => {
      const q = -Math.PI / 2 - th + i * Math.PI / 5;
      return [cx + Math.cos(q) * r * sq, cy + Math.sin(q) * r];
    };
    const P = [];
    for (let i = 0; i < 10; i++) P.push(pt(i, i % 2 ? 11.5 : 26));
    // 吊り紐
    const H = (x, y) => [35.5 + y * Math.sin(th) + x * Math.cos(th), 8 + y * Math.cos(th) - x * Math.sin(th)];
    part(() => line(H(0, 6)[0], H(0, 6)[1], P[0][0], P[0][1], "#e8303e", 2));
    part(() => { for (let i = 0; i < 10; i++) poly([[cx, cy], P[i], P[(i + 1) % 10]], "#fdc128"); });
    for (let i = 0; i < 10; i++) {
      const ray = i % 2 ? i + 1 : i, side = i % 2 ? -1 : 1;
      const normal = -Math.PI / 2 - th + ray * Math.PI / 5 + side * Math.PI / 2;
      const lit = 0.5 + 0.46 * Math.cos(normal + Math.PI * 0.72 - 0.25 * Math.sin(a));
      poly([[cx, cy], P[i], P[(i + 1) % 10]], (x, y) => pick(GOLD, lit - Math.hypot(x - cx, y - cy) * 0.004 + 0.04, x, y, 0.8));
    }
    for (let i = 0; i < 10; i++) {
      line(cx, cy, P[i][0], P[i][1], i % 2 ? "#a85a04" : "#fff6c0");
    }
    for (let i = 0; i < 10; i += 2) {
      const q = pt(i, 20);
      px(q[0], q[1], "#ffffff");
    }
    ell(cx, cy, 1.6, 1.6, "#fffbe0");
    sheen(6, 14, 65, 66, t / 48 * 130 - 4, 8, 0.6);
    part(() => ell(P[0][0], P[0][1] + 1, 2.4, 2.4, ball(P[0][0], P[0][1] + 1, 2.6, 2.6, ["#a01028", "#e8303e", "#ff8a88"])));
    outline();
    // 吊り輪は全体の輪郭の後に描き、中の穴を残す
    const loop = [H(0, -3), H(4.4, -0.4), H(4.2, 2), H(0, 6), H(-4.2, 2), H(-4.4, -0.4), H(0, -3)];
    part(() => { for (let i = 1; i < loop.length; i++) line(loop[i - 1][0], loop[i - 1][1], loop[i][0], loop[i][1], "#e8303e"); }, K, true);
    twinkle(t, 2, 14, 20);
    twinkle(t, 14, 58, 57);
    twinkle(t, 26, 57, 17);
    twinkle(t, 38, 11, 55);
    twinkle(t, 20, Math.round(cx) - 7, Math.round(cy) - 6);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_paper_star_gold_16bit;
},
function(){
const deco_mini_cactus_pot_16bit = (() => {
  // 三連ミニサボテン　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.9) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const GR = ["#1d6a42", "#2a8a4c", "#42aa56", "#68c862", "#a4e47c"];
    const OL = C("#15432e");
    part(() => rrect(5, 56, 62, 9, 3, grad(0, 56, 0, 65, ["#f4c886", "#dca464", "#c08448", "#9c6434", "#7a4a28"])));
    for (let i = 0; i < 9; i++) rect(8 + i * 7 - (i % 3), 59 + (i * 2) % 4, 4, 1, "#a06a38");
    const jig = k => {
      const u = (t - k * 16 + 48) % 48;
      return u < 16 ? Math.sin(u / 16 * Math.PI * 4) * (1 - u / 20) : 0;
    };
    const shape = (x0, k) => {
      const s = jig(k), sx = 1 - 0.14 * s, sy = 1 + 0.13 * s;
      const X = x => x0 + (x - x0) * sx, Y = y => 44 - (44 - y) * sy;
      return {
        X, Y,
        blob(x, y, rx, ry) {
          part(() => ell(X(x), Y(y), rx * sx, ry * sy, ball(X(x), Y(y), rx * sx + 0.5, ry * sy + 0.5, GR, 0.8)), OL);
        },
        spine(x, y) {
          px(X(x), Y(y), "#fffbd0");
          px(X(x) - 1, Y(y) - 1, "#d4f0a0");
        }
      };
    };
    const flower = (x, y, c, d) => {
      part(() => { for (const o of [[-2.4, 0], [2.4, 0], [0, -2.2], [-1.6, 1.6], [1.6, 1.6]]) ell(x + o[0], y + o[1], 1.7, 1.7, c); }, K);
      rect(Math.round(x) - 1, Math.round(y) - 1, 3, 2, d);
      px(x - 2, y - 2, "#ffffff");
    };
    // 丸サボテン
    const A = shape(15, 0);
    A.blob(15, 35, 8.4, 9.6);
    for (const o of [-0.6, 0, 0.6]) {
      for (let v = -8; v <= 8; v++) A.spine !== null && px(A.X(15 + o * 8.4 * Math.sqrt(1 - (v / 9.6) ** 2)), A.Y(35 + v), "#2a8a4c");
      for (let v = -6; v <= 6; v += 4) A.spine(15 + o * 8, 35 + v + (o ? 1 : 0));
    }
    flower(A.X(15), A.Y(25), "#ff6a9c", "#ffe15a");
    // 柱サボテン
    const B = shape(35.5, 1);
    const arm = (p, w) => part(() => {
      for (let i = 1; i < p.length; i++) {
        for (let u = 0; u <= 1; u += 0.1) {
          const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u;
          ell(B.X(x), B.Y(y), w, w, ball(B.X(x) - 0.5, B.Y(y), w + 1.4, 20, GR.slice(0, 4)));
        }
      }
    }, OL);
    arm([[32, 32], [28, 32], [28, 24]], 2.2);
    arm([[39, 36], [43, 36], [43, 29]], 2);
    part(() => {
      for (let y = 13; y <= 44; y++) {
        const w = y < 19 ? 5.6 * Math.sqrt(Math.max(0, 1 - ((19 - y) / 6.2) ** 2)) : 5.6;
        for (let v = B.Y(y); v < B.Y(y + 1); v += 0.5) {
          for (let x = Math.round(B.X(35.5 - w)); x <= Math.round(B.X(35.5 + w)); x++) px(x, v, cyl(B.X(30), B.X(41), GR));
        }
      }
    }, OL);
    for (const o of [33, 38]) {
      for (let y = 16; y <= 42; y++) px(B.X(o), B.Y(y), "#2a8a4c");
      for (let y = 18; y <= 40; y += 5) B.spine(o, y + (o > 35 ? 2 : 0));
    }
    B.spine(28, 26); B.spine(43, 31);
    flower(B.X(35.5), B.Y(13), "#ffb02e", "#fff0a0");
    // うさぎ耳サボテン
    const D = shape(56, 2);
    D.blob(52, 24, 3.8, 6.4);
    D.blob(60.5, 23, 3.8, 6.4);
    D.blob(56, 36, 7.4, 8.6);
    for (const q of [[52, 21], [51, 26], [60, 20], [62, 25], [53, 32], [59, 31], [56, 37], [51, 38], [61, 38], [54, 42]]) {
      px(D.X(q[0]), D.Y(q[1]), "#fff3a0"); px(D.X(q[0]) + 1, D.Y(q[1]), "#d8c454");
    }
    const pot = (x, ramp, deco) => {
      part(() => poly([[x - 8, 46], [x + 8, 46], [x + 6, 59], [x - 6, 59]], cyl(x - 8, x + 8, ramp)));
      deco(x);
      part(() => rrect(Math.round(x - 9), 43, 19, 5, 2, cyl(x - 9, x + 9, ramp)));
      rect(Math.round(x - 7), 43, 15, 2, "#6a3c2c");
      for (let i = -5; i <= 5; i += 3) px(x + i, 43, "#c8a078");
      rect(Math.round(x - 7), 45, 6, 1, "#ffffff");
    };
    pot(15, ["#c04a78", "#e06c96", "#ff92b4", "#ffb8d0", "#ffdce8"], x => {
      for (const q of [[-5, 50], [0, 53], [5, 50], [-3, 56], [3, 56]]) rect(x + q[0], q[1], 2, 2, "#fff4f8");
    });
    pot(35.5, ["#1f8c84", "#37aca0", "#5ccebc", "#90e6d4", "#d0fbf0"], x => {
      rect(x - 7, 51, 15, 2, "#f4fffc"); rect(x - 6, 55, 13, 1, "#f4fffc");
    });
    pot(56, ["#6a50b4", "#8a70d4", "#ab92ee", "#c9b6fc", "#e8dcff"], x => {
      for (let i = -7; i <= 7; i++) { const y = 52 + Math.abs(((i + 20) % 6) - 3); px(x + i, y, "#ffe878"); px(x + i, y + 1, "#ffe878"); }
    });
    outline();
    twinkle(t, 10, 48, 11);
    twinkle(t, 40, 20, 15);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_mini_cactus_pot_16bit;
},
function(){
const deco_aroma_diffuser_16bit = (() => {
  // リードディフューザー　12fps・48コマ
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const memo = {};
  function C(h) {
    let v = memo[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = memo[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = C("#251728");
  let cur = main;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
    if (typeof c === "function") c = c(x, y);
    if (c) cur[y * N + x] = typeof c === "string" ? C(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y)), xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      const d = Math.max(0, r - j - 0.5, j - (h - r) + 0.5);
      const e = d > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
      for (let i = e; i < w - e; i++) px(x + i, y + j, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w === 1) px(x, y, c);
      else if (w === 2) { px(x, y, c); px(x + 1, y, c); px(x, y + 1, c); px(x + 1, y + 1, c); }
      else for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { if (!j || !k) px(x + k, y + j, c); }
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0));
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry, z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0 || 1) * 2 - 0.6) * 1.15)), x, y, d);
  }
  // 別レイヤーに描き、輪郭を付けて重ねる。free なら透明部分にも輪郭を出す
  function part(draw, edge = K, free = false) {
    cur = temp; draw(); cur = main;
    if (edge) {
      for (let i = N * 2; i < N * N - N * 2; i++) {
        if (!temp[i] && (free || main[i]) && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = temp[i]; temp[i] = 0; }
  }
  // 全体の外周。右下側だけ1px厚くする
  function outline() {
    for (let i = N * 2; i < N * N - N * 2; i++) {
      if (!main[i] && (main[i - 1] || main[i + 1] || main[i - N] || main[i + N])) temp[i] = 1;
    }
    for (let i = N * 3; i < N * N - N * 2; i++) {
      if (!main[i] && !temp[i] && (temp[i - 1] || temp[i - N])) main[i] = K;
    }
    for (let i = 0; i < N * N; i++) if (temp[i]) { main[i] = K; temp[i] = 0; }
  }
  function light(v, k) {
    const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
    return (0xff000000 | ((b + (255 - b) * k) << 16) | ((g + (255 - g) * k) << 8) | (r + (255 - r) * k)) >>> 0;
  }
  // 斜めに流れる光沢。輪郭色は変えない
  function sheen(x0, y0, x1, y1, pos, w, k) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x, d = x + y * 0.7 - pos;
        if (d >= 0 && d < w && main[i] && main[i] !== K) main[i] = light(main[i], d < w * 0.6 ? k : k * 0.5);
      }
    }
  }
  function spark(x, y, r, tip = "#ffd83d") {
    if (r < 1) return;
    part(() => {
      for (let i = 1; i <= r; i++) {
        const c = i === r && r > 1 ? tip : "#fffef0";
        px(x - i, y, c); px(x + i, y, c); px(x, y - i, c); px(x, y + i, c);
      }
      px(x, y, "#ffffff");
      if (r > 2) { px(x - 1, y - 1, tip); px(x + 1, y - 1, tip); px(x - 1, y + 1, tip); px(x + 1, y + 1, tip); }
    }, K, true);
  }
  function twinkle(t, at, x, y, tip) {
    const u = (t - at + 48) % 48;
    if (u < 10) spark(x, y, [1, 1, 2, 3, 3, 3, 2, 2, 1, 1][u], tip);
  }

  function scene(t, a) {
    const tips = [[14, 21], [23, 15], [35, 13], [48, 15], [57, 21]];
    tips.forEach((q, k) => {
      const x = 35.5 + (k - 2) * 2;
      part(() => line(x, 30, q[0], q[1], "#c98d50", 2));
      line(x, 30, q[0], q[1], "#eec088");
      rect(q[0], q[1], 2, 2, "#8a5a30");
    });
    const half = y => 18.2 * Math.sqrt(Math.max(0, 1 - ((y - 50) / 16) ** 2));
    const surface = x => 47 + Math.round(0.9 * Math.sin(x * 0.28 + a * 2));
    part(() => {
      const glass = ball(35.5, 49, 21, 18, ["#9cc4e4", "#b6d8f2", "#cce8fa", "#e2f4fe", "#f6fdff"], 0.8);
      const oil = ball(35.5, 51, 20, 17, ["#a45010", "#c97216", "#e89824", "#fbba42", "#ffda7c"], 0.9);
      for (let y = 35; y <= 64; y++) {
        for (let x = Math.round(35.5 - half(y)); x <= Math.round(35.5 + half(y)); x++) px(x, y, y >= surface(x) ? oil : glass);
      }
    });
    for (let k = 0; k < 5; k++) {
      const x0 = 35.5 + (k - 2) * 2, x1 = 35.5 - (k - 2) * 4.6;
      for (let y = 35; y <= 61; y++) {
        const x = x0 + (x1 - x0) * (y - 35) / 26;
        px(x, y, y >= surface(Math.round(x)) ? "#a05a1a" : "#b48a64");
      }
    }
    for (let x = 18; x <= 53; x++) {
      const y = surface(x);
      if (Math.abs(x - 35.5) < half(y) - 0.5) { px(x, y, "#fff2bc"); px(x, y + 1, "#ffd06a"); }
    }
    rect(23, 60, 26, 1, "#ffc04a");
    for (let y = 41; y <= 58; y++) {
      const x = 35.5 - half(y) + 3;
      px(x, y, "#ffffff");
      if (y > 44 && y < 55) px(x + 1, y, "#ffffff");
    }
    rect(48, 56, 2, 2, "#fff6d8"); px(47, 59, "#fff6d8");
    for (let k = 0; k < 3; k++) {
      const p = (t + k * 16) % 48;
      const x = 27 + k * 8 + Math.round(Math.sin(a + k * 2)), y = 61 - Math.floor(p * 0.25);
      if (y > surface(x) + 2) px(x, y, "#fff0b0");
    }
    part(() => rect(29, 30, 13, 7, cyl(29, 41, ["#8cb4d8", "#b4d6f0", "#d8eefc", "#ffffff"])));
    part(() => rrect(27, 27, 17, 6, 2, cyl(27, 43, ["#8a5204", "#bc7c10", "#e8ac24", "#ffd654", "#fff2b4"])));
    rect(30, 28, 7, 1, "#fff8d0");
    rect(27, 31, 17, 1, "#a86a08");
    part(() => rect(28, 35, 15, 3, cyl(28, 42, ["#8a1c34", "#c2334a", "#ec5664", "#ff9098"])));
    part(() => {
      for (const s of [-1, 1]) {
        poly([[35.5, 36.5], [35.5 + s * 6, 34], [35.5 + s * 6, 39]], "#ec5664");
        line(35.5, 37, 35.5 + s * 3, 43, "#c2334a");
      }
    });
    rect(34, 35, 4, 3, "#ff9098");
    sheen(17, 27, 54, 64, t / 48 * 130 - 6, 6, 0.4);
    outline();
    const edge = C("#c67a98");
    tips.forEach((q, k) => {
      for (let j = 0; j < 2; j++) {
        const p = (t + k * 5 + j * 12) % 24;
        const x = Math.round(q[0] + Math.sin(p * 0.42 + k + j * 3) * 2.4);
        const y = Math.round(q[1] - 3 - p * (q[1] - 9) / 23);
        part(() => {
          px(x, y, "#fffdf4");
          if (p < 17) { px(x - 1, y, "#ffd9b0"); px(x + 1, y, "#ffd9b0"); px(x, y - 1, "#ffd9b0"); px(x, y + 1, "#ffd9b0"); }
          if (p >= 7 && p < 9) { px(x - 2, y, "#ffc0cc"); px(x + 2, y, "#ffc0cc"); px(x, y - 2, "#ffc0cc"); px(x, y + 2, "#ffc0cc"); }
        }, p < 20 ? edge : C("#dd9ab4"), true);
      }
    });
    twinkle(t, 8, 24, 43);
    twinkle(t, 30, 51, 45);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(t, t / 48 * Math.PI * 2);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return deco_aroma_diffuser_16bit;
}
]);
