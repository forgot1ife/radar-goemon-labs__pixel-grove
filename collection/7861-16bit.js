window.pixelBatch("7861-16bit",[
function(){
const bamboo_tea_whisk_stand_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const CE = ["#3c6c68", "#5c948a", "#80b8a8", "#a4d4c2", "#c6eada", "#e6faf0"];
  const widthAt = (y) => {
    const keys = [[8, 3], [10, 9], [13, 13], [18, 17], [24, 18], [29, 16], [34, 11], [38, 9], [43, 10], [48, 14], [52, 20], [55, 23], [58, 23], [60, 21], [61, 18]];
    for (let i = 1; i < keys.length; i++) {
      const [a, wa] = keys[i - 1], [b, wb] = keys[i];
      if (y <= b) return wa + (wb - wa) * (y - a) / (b - a);
    }
    return 18;
  };
  const sweep = -30 + (t / 48) * 100;
  part(() => {
    for (let y = 8; y <= 61; y++) {
      const h = Math.round(widthAt(y));
      for (let x = 34 - h; x <= 34 + h; x++) {
        const u = (x - 34) / h;
        let l = Math.cos((u + 0.42) * 1.25) * 0.82 + 0.08;
        if (y < 26) l += (26 - y) / 60;
        if (y > 30 && y < 40) l -= 0.2;
        if (y >= 56) l -= 0.16;
        if (y >= 50 && y <= 52) l += 0.2;
        let c = pick(CE, l, x, y, 0.8);
        const s = x + (y - 30) * 0.45 - sweep;
        if (s >= 0 && s < 3) c = l > 0.3 ? "#ffffff" : CE[4];
        else if (s >= 5 && s < 6) c = CE[5];
        px(x, y, c);
      }
    }
  }, "#1c3438");
  // 貫入（細いひび模様）
  [
    [[22, 17], [26, 20], [25, 25], [29, 28]], [[26, 20], [32, 18], [36, 22], [43, 21]], [[36, 22], [38, 28], [45, 29]],
    [[32, 18], [33, 12]], [[25, 25], [19, 27]], [[38, 28], [35, 32]],
    [[18, 55], [24, 53], [27, 58]], [[24, 53], [31, 50], [37, 54], [44, 52], [50, 55]], [[37, 54], [36, 60]], [[31, 50], [30, 44], [34, 39]]
  ].forEach(p => path(p, "#6ca498"));
  // 台のくびれと底の土見せ
  arc(34, 34, 11, 3, 0.15, 3.0, "#3c6c68");
  arc(34, 47, 16, 4, 0.2, 2.9, "#e6faf0");
  arc(34, 56, 22, 3, 0.2, 2.95, "#3c6c68");
  path([[18, 60], [24, 61], [44, 61], [50, 60]], "#c89c74");
  // 艶の映り込み
  path([[23, 16], [20, 19], [19, 23]], W, 2); px(20, 28, W); px(21, 29, W);
  path([[31, 38], [30, 41]], W); px(16, 55, W); px(17, 54, W);
  star(46, 14, 4 * pulse(t, 10, 16, 18, 25), W, "#3c6c68");
  star(13, 42, 3 * pulse(t, 30, 35, 37, 44), W, "#3c6c68");
  star(55, 40, 2 * pulse(t, 0, 5, 7, 14) + 1, W, "#3c6c68");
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
return bamboo_tea_whisk_stand_16bit;
},
function(){
const fx_aurora_ribbon_halo_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const GR = ["#0c4c58", "#0c8468", "#1cc484", "#5cf0a0", "#d8ffe0"];
  const PU = ["#2c1c68", "#54309c", "#8850d0", "#bc84f4", "#f4dcff"];
  const pts = [];
  for (let i = 0; i < 220; i++) {
    const a = i / 220 * Math.PI * 2;
    const den = 1 + Math.sin(a) * Math.sin(a);
    const x = 34 + 27 * Math.cos(a) / den;
    const y = 34 + 34 * Math.sin(a) * Math.cos(a) / den + 1.5 * wave(t, 48, a * 3);
    pts.push([Math.round(x), Math.round(y), a, -Math.cos(a) * Math.sin(a)]);
  }
  pts.sort((p, q) => p[1] - q[1]);
  part(() => {
    pts.forEach(([x, y, a]) => {
      const up = Math.round(8 + 4 * wave(t, 48, -a * 3) + 2 * wave(t, 24, a * 7));
      const green = Math.sin(a + t / 48 * Math.PI * 2) + 0.35 * Math.sin(x / 3) > 0;
      const R = green ? GR : PU;
      for (let j = -up; j <= 4; j++) {
        const yy = y + j;
        const k = j < 0 ? -j / up : 0;
        const ray = Math.sin(x * 1.1 + a * 5 - t / 48 * Math.PI * 4);
        if (k > 0.62 && bayer(x, yy) < (k - 0.62) * 2.4) continue;
        let i;
        if (j >= 2) i = j >= 4 ? 1 : 2;
        else if (j >= 0) i = ray > 0.4 ? 4 : 3;
        else i = k < 0.3 ? (ray > 0 ? 3 : 2) : k < 0.6 ? (ray > 0.3 ? 2 : 1) : (ray > 0.5 ? 1 : 0);
        px(x, yy, R[i]);
      }
    });
  }, "#141838");
  // 流れる光の粒
  for (let k = 0; k < 4; k++) {
    const a = (t / 48 + k / 4) * Math.PI * 2;
    const den = 1 + Math.sin(a) * Math.sin(a);
    star(34 + 27 * Math.cos(a) / den, 34 + 34 * Math.sin(a) * Math.cos(a) / den, 2, W, "#1c5c6c");
  }
  [[34, 9, 0, "#d8ffe0"], [12, 53, 12, "#f4dcff"], [54, 55, 24, "#d8ffe0"], [52, 12, 36, "#f4dcff"], [31, 57, 6, "#f4dcff"], [10, 15, 30, "#d8ffe0"]].forEach(([x, y, ph, c]) => {
    const k = (t + ph) % 48;
    if (k < 24) star(x, y, 1 + 3 * pulse(k, 0, 9, 13, 24), c, "#38407c");
    else part(() => px(x, y, c), "#38407c");
  });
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
return fx_aurora_ribbon_halo_16bit;
},
function(){
const fire_hose_cabinet_red_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const RD = ["#5c0c18", "#8c1420", "#c01c24", "#e8342c", "#ff6a50", "#ffa890"];
  const on = pulse(t % 24, 0, 6, 12, 20);
  // 側面と上面
  part(() => { poly([[48, 17], [55, 13], [55, 55], [48, 60]], vgrad(13, 60, [RD[2], RD[1], RD[0]])); });
  part(() => { poly([[11, 17], [18, 13], [55, 13], [48, 17]], RD[4]); });
  // 正面の扉
  part(() => {
    rect(11, 17, 38, 43, (x, y) => pick([RD[1], RD[2], RD[3], RD[3], RD[4]], 0.8 - (x - 11) / 80 - (y - 17) / 100, x, y, 0.8));
    rect(11, 17, 38, 1, RD[5]); rect(11, 17, 1, 42, RD[4]);
    rect(14, 20, 32, 34, RD[1]);
  });
  // 窓の中のホースとノズル
  part(() => {
    rect(16, 22, 28, 30, vgrad(22, 52, ["#38283c", "#50404c", "#685860"]));
    rect(16, 22, 28, 2, "#241828");
  }, "#3c0810");
  part(() => {
    oval(29, 37, 12, 12, ball(27, 34, 17, 17, ["#a8a8c0", "#d0d0e0", "#f0f0f8", "#ffffff"]));
    for (let r = 10; r >= 4; r -= 3) arc(29, 37, r, r, 0, Math.PI * 2, "#8c8ca8");
    arc(29, 37, 11, 11, 3.4, 4.6, W);
    oval(29, 37, 2, 2, "#c01c24"); px(28, 36, "#ffa890");
  }, "#2c2438");
  part(() => { poly([[39, 39], [42, 38], [41, 47], [38, 48]], "#e8e8f4"); line(40, 39, 39, 47, "#a0a0bc"); }, "#3c3450");
  part(() => {
    poly([[36, 47], [42, 46], [40, 51], [37, 51]], tube(35, 43, ["#7c4c08", "#b88014", "#f0bc30", "#ffe880"]));
    rect(36, 47, 7, 2, "#ffd858");
  });
  part(() => { rect(20, 25, 3, 5, "#c8942c"); rect(18, 25, 7, 2, "#f0c450"); });
  // ガラスの反射（ゆっくり横切る）
  const s = 8 + Math.round((t / 48) * 70);
  for (let y = 23; y < 52; y++) for (let x = 16; x < 44; x++) {
    const d = x + Math.floor((y - 23) * 0.6) - s;
    if ((d >= 0 && d < 3 && (x + y) % 2 === 0) || d === 5) px(x, y, "#d8f0ff");
  }
  path([[18, 33], [23, 26]], "#d8f0ff"); path([[18, 37], [20, 35]], "#d8f0ff");
  // 取っ手と下段
  part(() => { rect(45, 36, 2, 9, "#e8ecf8"); rect(45, 44, 2, 1, "#8c94b0"); });
  rect(16, 56, 28, 1, RD[0]); rect(16, 57, 28, 1, RD[4]);
  part(() => { rect(14, 60, 4, 1, "#3c3450"); rect(43, 60, 4, 1, "#3c3450"); });
  // 位置表示灯
  part(() => { rect(24, 11, 14, 3, "#8c94b0"); rect(24, 11, 14, 1, "#dce4f4"); });
  part(() => {
    oval(31, 8, 5, 4, on > 0.5 ? ball(29, 6, 8, 7, ["#ff3820", "#ff6c38", "#ffac60", "#fff0b0"]) : ball(29, 6, 8, 7, ["#70101c", "#a01824", "#d02c2c", "#ff7060"]));
    rect(26, 9, 11, 2, on > 0.5 ? "#ff6c38" : "#a01824");
    px(29, 6, W);
  });
  if (on > 0.3) {
    const L = 3 + Math.round(on * 3);
    [[-1, 0], [1, 0], [-1, -0.45], [1, -0.45]].forEach(([dx, dy]) => part(() => {
      line(31 + dx * 9, 8 + dy * 8, 31 + dx * (9 + L), 8 + dy * (8 + L), "#ffd850");
    }, "#a83018"));
  }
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
return fire_hose_cabinet_red_16bit;
},
function(){
const oyster_reef_shoal_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  // 澄んだ潮だまり
  part(() => {
    oval(34, 45, 27, 17, (x, y) => pick(["#1c6c94", "#2c8cac", "#40acc0", "#68ccd0", "#a0e8e0"], 0.25 + (y - 28) / 48 + 0.14 * Math.sin((x + y * 2) / 5 - t / 48 * Math.PI * 2), x, y, 0.8));
  }, "#103c5c");
  const SH = ["#4a4256", "#7a7280", "#a8a2a4", "#d4cec4", "#fbf8ec"];
  // 細長くいびつな牡蠣殻。蝶つがい側から層状のひだが広がる
  const shell = (cx, cy, rx, ry, a, tint) => {
    const c = Math.cos(a), s = Math.sin(a);
    part(() => {
      for (let y = Math.floor(cy - rx - 3); y <= cy + rx + 3; y++) for (let x = Math.floor(cx - rx - 3); x <= cx + rx + 3; x++) {
        const u = ((x - cx) * c + (y - cy) * s) / rx, v = (-(x - cx) * s + (y - cy) * c) / (ry * (0.62 + 0.38 * Math.max(-1, Math.min(1, ((x - cx) * c + (y - cy) * s) / rx + 0.45))));
        const d = u * u + v * v;
        const edge = 1 + 0.26 * Math.sin(Math.atan2(v, u) * 7 + cx);
        if (d > edge) continue;
        const lay = ((Math.hypot(u + 1.1, v * 0.55) * rx / 3.2 + Math.sin(v * 5 + cy) * 0.22) % 1 + 1) % 1;
        let col = pick(SH, 0.56 - u * 0.1 - v * 0.34, x, y, 0.5);
        if (lay < 0.24) col = tint || SH[1];
        else if (lay > 0.74) col = v < 0.3 ? SH[4] : SH[3];
        if (d > edge - 0.3 && v < -0.25) col = SH[4];
        if (v > 0.28 && v < 0.52 && u > -0.25 && u < 0.85) col = v < 0.4 ? SH[0] : SH[4];
        px(x, y, col);
      }
    }, "#2c2438");
  };
  shell(23, 25, 12, 6, -1.15, "#8c7c94");
  shell(36, 23, 13, 6, -1.6, "#a08870");
  shell(48, 30, 12, 6, -0.85);
  shell(16, 37, 10, 5, 0.65, "#a08870");
  shell(32, 35, 12, 6, -0.5);
  shell(46, 41, 12, 6, 0.5, "#8c7c94");
  shell(22, 45, 12, 6, -0.7);
  shell(52, 49, 8, 4, -0.3, "#a08870");
  shell(36, 48, 12, 6, 0.15, "#8c7c94");
  shell(17, 53, 8, 4, 0.25);
  shell(47, 55, 9, 4, 0.2);
  shell(29, 55, 9, 4, -0.35, "#a08870");
  // 藻とフジツボ
  [[19, 37], [40, 33], [33, 46], [50, 47]].forEach(([x, y]) => part(() => { oval(x, y, 2, 1.5, "#f0ece0"); px(x, y, "#5c5468"); }, "#5c5468"));
  [[8, 45, 0], [57, 40, 2], [42, 59, 4]].forEach(([x, y, ph]) => part(() => {
    for (let j = 0; j < 8; j++) px(x + Math.round(wave(t, 24, ph + j * 0.6) * j / 5), y - j, j % 3 ? "#3ca858" : "#7ad070");
    for (let j = 0; j < 5; j++) px(x + 2 + Math.round(wave(t, 24, ph + j) * j / 5), y - j + 1, "#2c8048");
  }, "#0c4434"));
  // ゆれる水面
  [[12, 58, 8, 0], [30, 61, 9, 2], [51, 60, 7, 4], [11, 31, 5, 1], [53, 24, 6, 3], [21, 16, 6, 5]].forEach(([x, y, w, ph]) => {
    const o = Math.round(wave(t, 48, ph) * 3);
    part(() => { line(x + o - w / 2, y, x + o + w / 2, y, "#d8fcf8"); px(x + o - w / 2 - 1, y + 1, "#a0e8e0"); px(x + o + w / 2 + 1, y + 1, "#a0e8e0"); }, "#1c6c94");
  });
  star(38, 16, 4 * pulse(t, 5, 11, 13, 20), W, "#2c8cac");
  star(19, 41, 3 * pulse(t, 22, 27, 29, 36), W, "#5c5468");
  star(53, 44, 3 * pulse(t, 34, 39, 41, 47), W, "#5c5468");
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
return oyster_reef_shoal_16bit;
},
function(){
const bg_cloud_sea_cable_tower_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const inside = (x, y) => {
    if (x < 5 || x > 62 || y < 5 || y > 62) return false;
    const dx = Math.max(0, 11 - x, x - 56), dy = Math.max(0, 11 - y, y - 56);
    return dx * dx + dy * dy <= 40;
  };
  const clip = (c) => (x, y) => inside(x, y) ? (typeof c === "function" ? c(x, y) : c) : null;
  // 朝焼けの空
  part(() => {
    rect(5, 5, 58, 58, clip(vgrad(5, 48, ["#3c2c74", "#6c3c8c", "#a84c84", "#dc5c6c", "#f4805c", "#ffac64", "#ffd484"])));
  });
  oval(16, 33, 9, 9, "#ffbc70"); oval(16, 33, 7, 7, "#ffe08c"); oval(16, 33, 5, 5, "#fff8d0");
  [[8, 12], [20, 9], [27, 17], [55, 11], [50, 22]].forEach(([x, y], i) => { if ((t + i * 11) % 24 < 16) px(x, y, "#fff0e0"); });
  [[6, 22, 14], [42, 18, 16], [10, 26, 10]].forEach(([x, y, w]) => { rect(x, y, w, 1, "#ffb498"); rect(x + 3, y + 1, w - 4, 1, "#dc7488"); });
  // 遠くの岩峰
  part(() => { poly([[5, 50], [12, 37], [15, 40], [18, 35], [27, 50]], clip(vgrad(35, 50, ["#8c5c84", "#6c4470"]))); }, "#4c2c5c");
  // 手前の岩峰
  part(() => {
    poly([[25, 54], [32, 40], [35, 42], [39, 36], [44, 38], [48, 34], [52, 42], [55, 40], [61, 54]], clip(vgrad(34, 54, ["#a87484", "#74506c", "#483458"])));
  }, "#2c1c3c");
  path([[39, 37], [37, 43], [33, 48]], "#ffc0a0"); path([[48, 35], [47, 42], [50, 47]], "#e89c94"); path([[18, 36], [15, 44]], "#d890a0");
  // 赤白の電波塔
  const tx = 43;
  part(() => {
    for (let y = 13; y <= 37; y++) {
      const h = Math.round(1 + (y - 13) * 0.24);
      const red = Math.floor((y - 13) / 5) % 2 === 0;
      px(tx - h, y, red ? "#ff5448" : "#fff4f0"); px(tx + h, y, red ? "#b81c28" : "#c8bcd4");
      const k = (y - 13) % 5;
      if (k === 4) for (let x = tx - h; x <= tx + h; x++) px(x, y, red ? "#d8303c" : "#e8e0ec");
      else { px(Math.round(tx - h + k * h / 2), y, red ? "#e83c3c" : "#dcd4e4"); px(Math.round(tx + h - k * h / 2), y, red ? "#d8303c" : "#dcd4e4"); }
    }
    rect(tx - 4, 24, 2, 3, "#e8e8f4"); rect(tx + 3, 19, 2, 2, "#e8e8f4");
    rect(tx, 10, 1, 3, "#c8bcd4");
  }, "#3c1834");
  // 航空灯の点滅
  const on = pulse(t % 24, 0, 6, 10, 18);
  if (on > 0.4) { arc(tx, 9, 4, 3, 0, 6.29, "#ff8468"); }
  part(() => { rect(tx - 1, 8, 3, 3, on > 0.4 ? "#ff3428" : "#8c1c30"); px(tx, 8, on > 0.4 ? "#fff0c0" : "#c04048"); }, "#4c0c1c");
  // 雲海（二層が流れる）
  const sea = (base, period, shift, bumps, cols) => {
    for (let x = 5; x <= 62; x++) {
      let top = base;
      const u = ((x + shift) % period + period) % period;
      bumps.forEach(([c, r]) => {
        for (const o of [-period, 0, period]) {
          const d = u - c - o;
          if (Math.abs(d) < r) top = Math.min(top, base - Math.round(Math.sqrt(r * r - d * d) * 0.75));
        }
      });
      for (let y = top; y <= 62; y++) {
        if (!inside(x, y)) continue;
        const k = y - top;
        px(x, y, k === 0 ? cols[0] : pick([cols[1], cols[2], cols[3]], k / 13, x, y, 0.8));
      }
    }
  };
  sea(47, 24, Math.floor(t / 2), [[3, 6], [12, 8], [20, 5]], ["#fff0e4", "#f8ccc4", "#dca8c0", "#b488b4"]);
  sea(55, 48, t, [[4, 7], [14, 9], [25, 6], [34, 10], [44, 6]], ["#ffffff", "#f8f4ff", "#e0dcf4", "#bcb4e0"]);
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
return bg_cloud_sea_cable_tower_16bit;
},
function(){
const tower_of_hanoi_rings_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const WD = ["#5a2c10", "#84461a", "#b06828", "#d8903c", "#f4b860", "#ffdc94"];
  const PX = [17, 34, 51];
  // 台座
  part(() => {
    poly([[8, 49], [60, 49], [63, 55], [5, 55]], vgrad(49, 55, [WD[5], WD[4], WD[3]]));
    rect(5, 55, 59, 6, vgrad(55, 61, [WD[3], WD[2], WD[1]]));
    rect(5, 55, 59, 1, WD[5]);
    path([[8, 58], [20, 57], [33, 59], [47, 58], [61, 59]], WD[1]);
    PX.forEach(x => oval(x, 51, 4, 1, WD[2]));
  });
  // 三本の棒
  PX.forEach(x => part(() => {
    rect(x - 1, 14, 3, 37, tube(x - 2, x + 2, WD));
    oval(x, 14, 2, 2, ball(x - 1, 13, 3, 3, WD));
  }));
  const disc = (x, y, w, ramp) => part(() => {
    const h = Math.floor(w / 2);
    for (let j = 0; j < 6; j++) {
      const inset = j === 0 || j === 5 ? 2 : j === 1 || j === 4 ? 1 : 0;
      for (let i = -h + inset; i <= h - inset; i++) {
        const u = i / h;
        let l = Math.cos((u + 0.4) * 1.15) * 0.8 + 0.1;
        if (j < 2) l += 0.22; else if (j > 3) l -= 0.24;
        px(x + i, y + j, pick(ramp, l, x + i, y + j, 0.5));
      }
    }
    rect(x - h + 3, y + 1, Math.max(2, Math.floor(w / 4)), 1, W);
  });
  disc(PX[0], 45, 20, ["#14246c", "#2444ac", "#3870e4", "#70acff", "#b8dcff"]);
  disc(PX[0], 39, 18, ["#0c5024", "#18803c", "#2cb45c", "#68e088", "#c0fcc8"]);
  disc(PX[0], 33, 16, ["#946004", "#cc9008", "#f4c418", "#ffe458", "#fff8b4"]);
  disc(PX[0], 27, 14, ["#903c04", "#c45c08", "#f4841c", "#ffac50", "#ffd8a0"]);
  // 一番上の赤い円盤が浮いて移り、戻る
  const ease = (k) => k * k * (3 - 2 * k);
  const c = t < 24 ? t : t - 24;
  const from = t < 24 ? 0 : 1;
  const sx = from ? PX[1] : PX[0], sy = from ? 45 : 21;
  const ex = from ? PX[0] : PX[1], ey = from ? 21 : 45;
  let x = sx, y = sy;
  if (c >= 4 && c < 9) y = sy + (6 - sy) * ease((c - 4) / 5);
  else if (c >= 9 && c < 15) { x = sx + (ex - sx) * ease((c - 9) / 6); y = 6 - Math.sin((c - 9) / 6 * Math.PI) * 2; }
  else if (c >= 15 && c < 20) { x = ex; y = 6 + (ey - 6) * ease((c - 15) / 5); }
  else if (c >= 20) { x = ex; y = ey - (c === 21 ? 1 : 0); }
  x = Math.round(x); y = Math.round(y);
  disc(x, y, 12, ["#74081c", "#ac1428", "#e42c38", "#ff6c64", "#ffc0b4"]);
  if (c >= 6 && c < 18) { [[-9, 1], [9, 3]].forEach(([dx, dy]) => rect(x + dx - 1, y + dy, 3, 1, "#ffb4a0")); }
  if (c >= 20) {
    const k = c - 20;
    const tx = from ? PX[0] : PX[1];
    part(() => { px(tx - 9 - k, ey + 4 - k, "#fff4b0"); px(tx + 9 + k, ey + 4 - k, "#fff4b0"); px(tx - 9 - k, ey + 5, "#fff4b0"); px(tx + 9 + k, ey + 5, "#fff4b0"); });
  }
  star(58, 22, 3 * pulse(t, 2, 8, 10, 17), "#ffe45c");
  star(58, 38, 3 * pulse(t, 28, 33, 35, 42), "#ffe45c");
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
return tower_of_hanoi_rings_16bit;
},
function(){
const electric_slushie_maker_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const ME = ["#3c4464", "#5c6890", "#8c9ab8", "#c0cce0", "#e8f0fa", "#ffffff"];
  const RD = ["#8c0c2c", "#c01838", "#e83448", "#ff6464", "#ff9c90", "#ffd4cc"];
  // ふた
  part(() => { rect(12, 9, 38, 4, "#e83448"); rect(12, 9, 38, 1, "#ff9c90"); rect(27, 6, 8, 3, "#c01838"); rect(27, 6, 8, 1, "#ff6464"); });
  // 透明タンク
  part(() => {
    for (let y = 14; y <= 39; y++) for (let x = 8; x <= 53; x++) {
      const dx = Math.max(0, 13 - x, x - 48), dy = Math.max(0, 19 - y, y - 34);
      if (dx * dx + dy * dy > 30) continue;
      const surf = 19 + Math.round(Math.sin(x / 5 + t / 48 * Math.PI * 4) * 1.2);
      let c;
      if (y < surf) c = x < 14 ? "#e8fbff" : "#c0e4f4";
      else if (y === surf) c = RD[5];
      else {
        c = pick([RD[1], RD[2], RD[2], RD[3], RD[4]], 1 - (y - 14) / 30 + Math.sin((x * 2 + y * 3) / 7) * 0.12, x, y, 0.8);
      }
      px(x, y, c);
    }
  });
  // 螺旋の羽根（斜めの帯が送られて回る）
  rect(10, 28, 42, 2, ME[3]);
  for (let x = 11; x <= 49; x++) {
    const h = 8 + Math.round(Math.sin(x * 0.5));
    for (let y = 29 - h; y <= 29 + h; y++) {
      const k = (((x - (y - 29) * 0.6 - t) % 12) + 12) % 12;
      const rim = Math.abs(y - 29) >= h - 1;
      if (k < 3.6) px(x, y, k < 1.2 ? "#ffffff" : k < 2.4 ? "#ffe4e0" : "#ffa8a4");
      else if (k < 4.8) px(x, y, RD[0]);
      else if (rim && k < 7) px(x, y, "#ff9c90");
    }
  }
  // 氷の粒
  [[15, 24, 0], [22, 35, 9], [30, 22, 21], [37, 36, 3], [44, 25, 15], [47, 33, 30], [18, 31, 27], [33, 32, 36], [40, 22, 42]].forEach(([x, y, ph]) => {
    const k = (t + ph) % 24;
    px(x, y, RD[5]); px(x + 1, y + 1, RD[4]);
    if (k < 6) { const r = k < 2 || k > 3 ? 1 : 2; for (let i = -r; i <= r; i++) { px(x + i, y, W); px(x, y + i, W); } }
  });
  path([[11, 18], [11, 29]], W, 2); path([[11, 33], [11, 35]], W); path([[15, 16], [23, 16]], W);
  // 本体台
  part(() => {
    rect(7, 41, 49, 20, vgrad(41, 61, [ME[4], ME[3], ME[3], ME[2]]));
    rect(7, 41, 49, 2, ME[5]);
    rect(7, 57, 49, 4, ME[1]); rect(7, 57, 49, 1, ME[2]);
    rect(52, 43, 4, 14, ME[2]);
  });
  part(() => {
    rect(12, 46, 22, 9, "#e83448"); rect(12, 46, 22, 1, "#ff9c90"); rect(12, 54, 22, 1, "#8c0c2c");
    oval(19, 50, 2.6, 2.6, "#ffffff"); px(19, 47, "#3ca858"); px(20, 47, "#3ca858");
    px(18, 50, "#e83448"); px(20, 51, "#e83448"); px(20, 49, "#e83448");
    rect(25, 49, 7, 1, W); rect(25, 52, 5, 1, "#ff9c90");
  }, ME[0]);
  for (let i = 0; i < 4; i++) rect(38 + i * 3, 47, 1, 7, ME[1]);
  const lamp = t % 24 < 12;
  part(() => { rect(51, 47, 3, 3, lamp ? "#68f080" : "#2c8c48"); px(51, 47, W); });
  part(() => { rect(10, 61, 7, 2, ME[0]); rect(46, 61, 7, 2, ME[0]); });
  // 注ぎ口
  part(() => {
    rect(54, 30, 6, 6, tube(53, 61, ME));
    rect(56, 36, 3, 4, ME[2]);
    rect(56, 22, 3, 8, "#30304c"); oval(57, 22, 2, 2, "#5c5c80"); px(56, 21, W);
  });
  const k = t % 24;
  if (k < 14) part(() => { const y = 41 + Math.floor(k * 1.1); rect(57, y, 1, 2, RD[2]); px(57, y, RD[4]); });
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
return electric_slushie_maker_16bit;
},
function(){
const map_measuring_opisometer_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function star(x, y, r, c = "#fffefd", edge = "#251728") {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      const k = Math.floor(r / 3);
      if (k) rect(x - k, y - k, 2 * k + 1, 2 * k + 1, c);
    }, edge);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const CH = ["#3c4868", "#647494", "#94a4c0", "#c4d0e4", "#ecf4ff", "#ffffff"];
  const BR = ["#6e3c0c", "#a86c14", "#d89c24", "#f8cc48", "#ffec94"];
  const spin = t / 48 * Math.PI * 4;
  // 地図の曲線（点線が送られる）
  part(() => {
    for (let x = 8; x <= 60; x++) {
      const y = 61 + Math.round(Math.sin((x + 2) / 8));
      if ((x + Math.floor(t / 2)) % 6 < 4) { px(x, y, "#e84438"); px(x, y + 1, "#b02830"); }
    }
  }, "#fff0d0");
  // 上の吊り環
  part(() => { arc(34, 8, 3, 3, 0, 6.29, CH[2], 2); });
  part(() => { rect(31, 11, 7, 3, tube(30, 39, CH)); });
  // 文字盤の外枠
  part(() => { oval(34, 28, 17, 17, ball(32, 26, 20, 20, CH, 0.5)); });
  part(() => {
    oval(34, 28, 14, 14, ball(30, 24, 26, 26, ["#d8dce8", "#eceef4", "#fbfaf4", "#ffffff"], 0.4));
  }, CH[1]);
  for (let k = 0; k < 24; k++) {
    const a = k / 24 * Math.PI * 2, r = k % 3 === 0 ? 10 : 12;
    line(34 + Math.cos(a) * r, 28 + Math.sin(a) * r, 34 + Math.cos(a) * 13, 28 + Math.sin(a) * 13, k % 3 === 0 ? "#242c48" : "#7c84a0");
  }
  arc(34, 28, 7, 7, 0.6, 2.5, "#4c7cd0");
  // 赤い細針
  const a = -Math.PI / 2 + Math.sin(t / 48 * Math.PI * 2) * 2.2;
  line(34, 28, 34 - Math.cos(a) * 4, 28 - Math.sin(a) * 4, "#a81c28", 2);
  line(34, 28, 34 + Math.cos(a) * 11, 28 + Math.sin(a) * 11, "#e82c30");
  line(34, 29, 34 + Math.cos(a) * 7, 29 + Math.sin(a) * 7, "#e82c30");
  part(() => { oval(34, 28, 2, 2, BR[3]); px(33, 27, BR[4]); });
  arc(34, 28, 15, 15, 3.5, 4.4, W);
  // 首と車輪を挟む腕
  part(() => { poly([[30, 45], [38, 45], [37, 48], [31, 48]], tube(29, 39, CH)); });
  part(() => { rect(32, 47, 5, 3, tube(31, 38, BR)); });
  // 真鍮の転がり車輪
  part(() => {
    for (let y = 46; y <= 63; y++) for (let x = 24; x <= 44; x++) {
      const dx = x - 34, dy = y - 54, d = Math.hypot(dx, dy);
      if (d > 7.4) continue;
      const an = Math.atan2(dy, dx) - spin;
      let c;
      if (d > 5) c = (Math.floor((an + 20 * Math.PI) / (Math.PI / 8)) % 2) ? pick(BR, 0.5 - dx / 20 - dy / 18, x, y, 0.5) : pick(BR, 0.8 - dx / 18 - dy / 16, x, y, 0.5);
      else if (Math.abs(Math.sin(an * 2)) * d < 1.1) c = BR[3];
      else c = "#4c2808";
      px(x, y, c);
    }
  });
  part(() => { rect(33, 48, 3, 6, tube(32, 37, CH)); });
  part(() => { oval(34, 54, 1.6, 1.6, CH[4]); });
  star(46, 17, 3 * pulse(t, 8, 14, 16, 23), W, CH[1]);
  star(22, 40, 3 * pulse(t, 30, 36, 38, 45), W, CH[1]);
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
return map_measuring_opisometer_16bit;
},
function(){
const fireplace_bellows_stand_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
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
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function tube(x0, x1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const IR = ["#14121c", "#282636", "#403e54", "#646280", "#9492b0", "#d0d0e4"];
  const BR = ["#6e3c0c", "#a86c14", "#d89c24", "#f8cc48", "#ffec94"];
  // 丸台座
  part(() => {
    oval(34, 59, 22, 3, IR[1]);
    oval(34, 57, 22, 3, htube(53, 62, IR));
    path([[18, 56], [28, 54], [38, 54]], IR[4]);
  });
  // 支柱と取っ手
  part(() => { rect(33, 11, 3, 46, tube(32, 37, IR)); rect(31, 53, 7, 4, IR[2]); rect(31, 53, 7, 1, IR[4]); });
  part(() => { arc(34, 8, 4, 4, 0, 6.29, BR[2], 2); px(31, 5, BR[4]); px(32, 4, BR[4]); });
  part(() => { rect(31, 13, 7, 3, tube(30, 39, BR)); });
  // 横木と掛けフック
  part(() => { rect(10, 18, 49, 3, htube(17, 22, IR)); oval(10, 19, 2, 2, BR[3]); oval(58, 19, 2, 2, BR[2]); });
  path([[14, 18], [31, 18]], IR[5]);
  const tool = (x, ph, head) => {
    const s = wave(t, 48, ph) * 2;
    const sx = (y) => x + Math.round(s * (y - 20) / 34);
    part(() => { px(x, 17, IR[4]); arc(x, 21, 2, 2, 0, 6.29, IR[3]); });
    part(() => { for (let y = 24; y <= 31; y++) { const o = sx(y); rect(o - 1, y, 3, 1, y % 3 === 0 ? BR[1] : BR[3]); px(o - 1, y, BR[4]); } oval(sx(23), 23, 1.6, 1.6, BR[3]); });
    part(() => head(sx));
    const g = (t + Math.round(ph * 8)) % 48;
    if (g < 8) { const y = 24 + g; px(sx(y) - 1, y, W); px(sx(y) - 1, y + 1, W); }
  };
  // 火かき棒
  tool(14, 0, (sx) => {
    for (let y = 32; y <= 50; y++) { px(sx(y), y, IR[3]); px(sx(y) + 1, y, IR[2]); }
    const o = sx(50);
    line(o, 50, o, 53, IR[3], 2); line(o, 49, o - 4, 48, IR[4], 2); px(o - 4, 46, IR[4]); px(o - 4, 47, IR[4]);
  });
  // トング
  tool(24, 1.4, (sx) => {
    for (let y = 32; y <= 51; y++) {
      const k = (y - 32) / 19, o = Math.round(Math.sin(k * Math.PI * 0.8) * 3 + k);
      px(sx(y) - o, y, IR[4]); px(sx(y) - o + 1, y, IR[2]); px(sx(y) + o, y, IR[3]); px(sx(y) + o + 1, y, IR[1]);
    }
    rect(sx(52) - 4, 51, 3, 3, IR[3]); rect(sx(52) + 3, 51, 3, 3, IR[2]);
    rect(sx(36) - 2, 36, 5, 2, BR[2]);
  });
  // 小ちりとり
  tool(45, 2.8, (sx) => {
    for (let y = 32; y <= 41; y++) { px(sx(y), y, IR[3]); px(sx(y) + 1, y, IR[2]); }
    const o = sx(46);
    poly([[o - 3, 41], [o + 3, 41], [o + 5, 51], [o - 5, 51]], vgrad(41, 51, [IR[4], IR[3], IR[2]]));
    line(o - 3, 43, o + 3, 43, IR[1]); line(o - 4, 50, o + 4, 50, IR[5]);
  });
  // 小ほうき
  tool(55, 4.2, (sx) => {
    for (let y = 32; y <= 39; y++) { px(sx(y), y, IR[3]); px(sx(y) + 1, y, IR[2]); }
    const o = sx(46);
    rect(o - 3, 39, 7, 4, tube(o - 4, o + 4, BR));
    for (let i = -4; i <= 4; i++) line(o + Math.round(i * 0.6), 43, o + i, 52 + (i & 1), i % 2 ? "#e8b860" : i < 0 ? "#c88c34" : "#94601c");
    rect(o - 3, 45, 7, 1, "#a82c24");
  });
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
return fireplace_bellows_stand_16bit;
},
function(){
const coin_sorter_counter_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main;
  const K = "#251728", W = "#fffefd";
  const cache = {};
  function rgb(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[y * N + x] = rgb(v);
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
      else oval(Math.round(x), Math.round(y), (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d) {
    const i = Math.floor(l * ramp.length + (d ? (bayer(x, y) - 0.5) * d : 0));
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vgrad(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? rgb(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }

  function art(t) {
  const BK = ["#161420", "#2a2838", "#444258", "#68667e", "#9c9ab4"];
  const GO = ["#8a5408", "#c48a14", "#f0bc2c", "#ffe264", "#fffac0"];
  const SI = ["#545c74", "#848ea8", "#b4bed4", "#dce4f2", "#ffffff"];
  // 上の皿
  part(() => {
    poly([[10, 9], [58, 9], [63, 17], [5, 17]], BK[3]);
    poly([[12, 11], [56, 11], [59, 15], [9, 15]], BK[0]);
    rect(5, 17, 59, 6, vgrad(17, 23, [BK[3], BK[2], BK[1]]));
    rect(5, 17, 59, 1, BK[4]);
  });
  [[17, 12, GO], [23, 13, SI], [30, 11, GO], [38, 13, SI], [45, 12, GO], [51, 13, SI]].forEach(([x, y, c]) => part(() => {
    oval(x, y, 3, 2, c[2]); oval(x, y, 1, 0.6, c[1]); px(x - 1, y - 1, c[4]);
  }));
  // 土台
  part(() => {
    rect(5, 52, 59, 10, vgrad(52, 62, [BK[2], BK[1], BK[0]]));
    rect(5, 52, 59, 2, BK[3]); rect(5, 52, 59, 1, BK[4]);
  });
  part(() => { rect(25, 56, 19, 4, "#143c2c"); }, BK[4]);
  for (let i = 0; i < 4; i++) rect(28 + i * 4, 57, 2, 2, (Math.floor(t / 6) + i) % 4 === 0 ? "#b8ffc0" : "#3cc868");
  part(() => { oval(12, 57, 2, 2, "#e83c44"); px(11, 56, "#ffb0a8"); });
  part(() => { oval(55, 57, 2, 2, "#3c8cf0"); px(54, 56, "#c0e0ff"); });
  // 透明な硬貨筒
  [[13, GO, 0, 5], [27, SI, 6, 4], [41, GO, 12, 3], [55, SI, 18, 4]].forEach(([x, c, ph, n]) => {
    part(() => {
      rect(x - 6, 25, 13, 27, "#cce8f8");
      rect(x - 6, 25, 1, 27, "#ffffff"); rect(x + 6, 25, 1, 27, "#6c9cc0"); rect(x + 5, 25, 1, 27, "#98c4e0");
    }, "#2c4464");
    part(() => { rect(x - 7, 23, 15, 3, BK[2]); rect(x - 7, 23, 15, 1, BK[4]); });
    const k = (t + ph) % 24;
    const coin = (y) => {
      y = Math.round(y);
      for (let j = 0; j < 4; j++) {
        if (y + j > 51) break;
        for (let i = -5; i <= 4; i++) {
          let col = j === 0 ? c[3] : j === 3 ? c[0] : (i < -3 ? c[3] : i < -1 ? c[4] : i < 2 ? c[2] : c[1]);
          if ((j === 3 || j === 0) && (i === -5 || i === 4)) col = c[0];
          px(x + i, y + j, col);
        }
      }
    };
    const sink = k / 6;
    for (let i = 0; i < n; i++) coin(48 - i * 4 + sink);
    if (k >= 12) coin(48 - n * 4 + sink);
    else {
      const top = 48 - n * 4 + 2;
      coin(26 + (top - 26) * (k / 12) * (k / 12));
    }
    if (k >= 12 && k < 17) {
      const y = Math.round(48 - n * 4 + sink);
      px(x - 5, y - 2, W); px(x - 4, y - 1, W); px(x + 4, y - 2, W); px(x + 3, y - 1, W); px(x, y - 3, W);
    }
    path([[x - 4, 28], [x - 4, 34]], "#ffffff");
  });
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
return coin_sorter_counter_16bit;
}
]);
