window.pixelBatch("7871-16bit",[
function(){
const trilobite_strata_core_16bit = (() => {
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
  function ball(cx, cy, rx, ry, ramp, d = 0.6) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function htube(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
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
  const phi = t / 48 * Math.PI * 2;
  const L = [
    ["#4c2410", "#743c1c", "#9c5c30", "#bc7c48"],
    ["#8c5c14", "#c08c24", "#e4b444", "#f8d878"],
    ["#4c4854", "#74707c", "#9c98a0", "#c4c0c4"],
    ["#641c14", "#94301c", "#bc4c28", "#dc7444"],
    ["#a88c64", "#ccb488", "#e8d4a8", "#f8ecc8"],
    ["#30241c", "#4c382c", "#6c5040", "#8c6c54"]
  ];
  const bounds = [8, 17, 22, 31, 38, 47, 54, 63];
  const order = [4, 0, 1, 2, 3, 5, 1];
  // 受け皿
  part(() => {
    oval(34, 57, 20, 5, htube(51, 63, ["#4a2008", "#74380f", "#a45c20", "#cc8434", "#eca858"]));
  });
  // 円柱の標本
  part(() => {
    for (let x = 20; x <= 48; x++) {
      const u = Math.max(-1, Math.min(1, (x - 34) / 14));
      const th = Math.asin(u) + phi;
      const curve = Math.sqrt(1 - u * u) * 3.5;
      const top = 9 + Math.round(curve), bot = 54 + Math.round(curve);
      for (let y = top; y <= bot; y++) {
        const yy = y - curve;
        let n = 0;
        while (n < 6 && yy > bounds[n + 1] + Math.sin(th + n * 1.7) * 2 + Math.sin(th * 3 + n) * 0.8) n++;
        const edge = yy - (bounds[n] + Math.sin(th + (n - 1) * 1.7) * 2 + Math.sin(th * 3 + n - 1) * 0.8);
        let l = Math.cos((u + 0.42) * 1.2) * 0.75 + 0.1;
        const grain = Math.sin(th * 13 + y * 2.3) + Math.sin(th * 7 - y * 1.7);
        if (grain > 1.2) l += 0.25; else if (grain < -1.3) l -= 0.25;
        let c = pick(L[order[n]], l, x, y, 0.6);
        if (n > 0 && edge < 1) c = L[order[n]][0];
        const shine = Math.round(48 - ((t * 1.5) % 72));
        if (x - 34 === shine - 14 && y % 2 === 0) c = L[order[n]][3];
        px(x, y, c);
      }
    }
  }, "#24120c");
  // 上の切り口
  part(() => {
    oval(34, 10, 14, 4, ball(30, 8, 20, 9, ["#a88c64", "#ccb488", "#e8d4a8", "#f8ecc8", "#fffae8"]));
  }, "#24120c");
  arc(34, 10, 9, 2.4, 0, 6.29, "#ccb488"); arc(34, 10, 4, 1, 0, 6.29, "#a88c64");
  // 回転する三葉虫の化石と小石
  const th0 = ((phi * -1 + 0.3) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
  [[0, 0], [Math.PI, 1]].forEach(([off, kind]) => {
    let a = th0 + off;
    a = Math.atan2(Math.sin(a), Math.cos(a));
    if (Math.abs(a) > 1.35) return;
    const x = Math.round(34 + Math.sin(a) * 13), w = Math.cos(a);
    const y = 36 + Math.round(w * 3);
    if (kind === 0) {
      part(() => {
        oval(x, y, 5 * w, 7, "#e8dcc0");
        oval(x, y - 4, 5 * w, 3, "#f8f0d8");
        for (let j = 0; j < 5; j++) rect(x - Math.round(4 * w), y - 1 + j * 2, Math.round(8 * w) + 1, 1, "#8c7458");
        rect(x, y - 2, 1, 9, "#6c5438");
        px(x - Math.round(3 * w), y - 4, "#3c2818"); px(x + Math.round(3 * w), y - 4, "#3c2818");
      }, "#3c2818");
    } else {
      part(() => { oval(x, y - 9, 3 * w, 2, "#c4c0c4"); px(x - 1, y - 10, W); });
      part(() => { oval(x - 2 * w, y + 9, 2 * w, 1.5, "#f8d878"); });
    }
  });
  path([[24, 15], [24, 26]], "#fff4d8"); path([[24, 30], [24, 33]], "#fff4d8");
  star(52, 16, 3 * pulse(t, 6, 12, 14, 21), "#fff4c0");
  star(15, 40, 3 * pulse(t, 28, 34, 36, 43), "#fff4c0");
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
return trilobite_strata_core_16bit;
},
function(){
const toy_stamp_roller_animals_16bit = (() => {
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
  const BL = ["#102c74", "#1c4cb0", "#2c74e4", "#54a4ff", "#a8d8ff"];
  const RD = ["#740c24", "#a81830", "#dc2c3c", "#ff5c58", "#ffa49c"];
  const WD = ["#84461a", "#b06828", "#d8903c", "#f4b860", "#ffdc94"];
  const paw = (x, y, c) => {
    rect(x - 2, y, 5, 3, c); rect(x - 1, y + 3, 3, 1, c);
    rect(x - 4, y - 2, 2, 2, c); rect(x - 2, y - 4, 2, 2, c); rect(x + 1, y - 4, 2, 2, c); rect(x + 3, y - 2, 2, 2, c);
  };
  // 紙と足跡の列
  part(() => { rect(5, 52, 58, 11, "#fff8e8"); rect(5, 61, 58, 2, "#e4d4b8"); });
  for (let i = -1; i < 4; i++) {
    const x = 45 - i * 16 + Math.round(t / 48 * 32) - 16;
    for (const xx of [x, x + 32]) {
      if (xx < 9 || xx > 59) continue;
      const y = 56 + (i & 1) * 2;
      rect(xx - 1, y, 3, 3, "#e8507c");
      px(xx - 3, y - 1, "#e8507c"); px(xx - 1, y - 2, "#e8507c"); px(xx + 1, y - 2, "#e8507c"); px(xx + 3, y - 1, "#e8507c");
    }
  }
  const bob = Math.round((wave(t, 24) + 1) / 2);
  // 持ち手を支える腕
  part(() => { line(10, 36 - bob, 10, 26 - bob, WD[2], 3); line(10, 26 - bob, 40, 22 - bob, WD[2], 3); line(10, 25 - bob, 39, 21 - bob, WD[4]); });
  // 青い持ち手
  part(() => {
    line(38, 23 - bob, 57, 9 - bob, BL[1], 9);
    line(38, 22 - bob, 56, 9 - bob, BL[2], 5);
    line(39, 20 - bob, 55, 8 - bob, BL[3], 2);
    line(42, 17 - bob, 50, 11 - bob, BL[4]);
  });
  [[45, 19], [50, 15]].forEach(([x, y]) => path([[x - 2, y - 2 - bob], [x + 2, y + 3 - bob]], BL[0]));
  part(() => { oval(38, 23 - bob, 4, 4, ball(37, 22 - bob, 6, 6, WD)); });
  // ゴムローラー
  const y0 = 29 - bob, y1 = 51 - bob;
  part(() => {
    for (let y = y0; y <= y1; y++) for (let x = 13; x <= 50; x++) {
      const v = (y - y0) / (y1 - y0) * 2 - 1;
      const inset = x < 16 ? 16 - x : x > 47 ? x - 47 : 0;
      if (Math.abs(y - (y0 + y1) / 2) > (y1 - y0) / 2 - inset) continue;
      px(x, y, pick(RD, Math.cos((v + 0.35) * 1.2) * 0.85 + 0.05 - (x > 46 ? 0.2 : 0), x, y, 0.6));
    }
  });
  // 回る肉球模様（円筒面に沿って流れる）
  const mid = (y0 + y1) / 2, R = (y1 - y0) / 2;
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2 + t / 48 * Math.PI * 2;
    if (Math.cos(a) < 0.1) continue;
    const cy = mid + Math.sin(a) * R * 0.9, sq = Math.cos(a);
    const x = k % 2 ? 37 : 24;
    const c = sq > 0.7 ? "#ffe0d8" : "#ffa49c";
    const put = (dx, dy, w, h) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const y = Math.round(cy + (dy + j) * sq);
        if (y > y0 && y < y1) px(x + dx + i, y, c);
      }
    };
    put(-2, 0, 5, 4); put(-4, -2, 2, 2); put(-2, -4, 2, 2); put(1, -4, 2, 2); put(3, -2, 2, 2);
  }
  rect(17, y0 + 4, 30, 1, "#ff8c80");
  // 軸受け
  part(() => { oval(11, 39 - bob, 2.6, 6, tube(8, 15, WD)); oval(11, 39 - bob, 1, 2, "#4a2410"); });
  star(52, 34, 4 * pulse(t, 6, 12, 14, 21), W);
  star(18, 14, 4 * pulse(t, 28, 34, 36, 43), "#ffe45c");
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
return toy_stamp_roller_animals_16bit;
},
function(){
const velodrome_track_bike_16bit = (() => {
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
  function htube(y0, y1, ramp, d = 0.6) {
    return (x, y) => {
      const u = (y - y0) / (y1 - y0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.4) * 1.15)), x, y, d);
    };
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
  const RD = ["#7c0818", "#b01024", "#e0202c", "#ff4c44", "#ff9c90"];
  const spin = t / 48 * Math.PI * 8;
  const rx = 18, fx = 50, wy = 45;
  // 競技場の走路
  part(() => {
    rect(5, 59, 59, 4, "#d89c5c"); rect(5, 59, 59, 1, "#f4c488"); rect(5, 62, 59, 1, "#a86c34");
    for (let x = 5; x < 64; x++) if ((x + t) % 12 < 7) px(x, 61, "#3c6cd0");
  });
  // 後輪（円盤）
  part(() => {
    for (let y = wy - 12; y <= wy + 12; y++) for (let x = rx - 12; x <= rx + 12; x++) {
      const dx = x - rx, dy = y - wy, d = Math.hypot(dx, dy);
      if (d > 12.4) continue;
      const a = Math.atan2(dy, dx);
      const s = Math.cos(a - spin / 2);
      let c = pick(["#14121c", "#22202e", "#343246", "#4c4a64"], 0.45 - dx / 30 - dy / 28, x, y, 0.5);
      if (Math.abs(s) > 0.97 && d > 3) c = Math.abs(s) > 0.993 ? "#ffffff" : "#9c9cc0";
      if (d > 10.6) c = "#0c0a12";
      px(x, y, c);
    }
    arc(rx, wy, 8, 8, spin, spin + 1.3, "#e8ecff");
    arc(rx, wy, 10, 10, 0, 6.29, "#6c6884");
  });
  // 前輪
  part(() => { arc(fx, wy, 11.5, 11.5, 0, 6.29, "#1c1a28", 2); });
  arc(fx, wy, 10, 10, 0, 6.29, "#b4bcd4");
  for (let k = 0; k < 3; k++) {
    const a = spin / 2 + k * Math.PI * 2 / 3;
    line(fx, wy, fx + Math.cos(a) * 9, wy + Math.sin(a) * 9, "#3c3a54", 2);
    line(fx, wy, fx + Math.cos(a) * 7, wy + Math.sin(a) * 7, "#8c8cb0");
  }
  arc(fx, wy, 12, 12, 3.6 + Math.sin(t / 48 * Math.PI * 2) * 0.3, 4.4 + Math.sin(t / 48 * Math.PI * 2) * 0.3, "#f0f4ff");
  // 赤い流線型フレーム
  part(() => {
    line(rx, wy, 27, 28, RD[1], 2); line(rx, wy, 32, 45, RD[1], 2);
    poly([[26, 27], [44, 26], [44, 30], [28, 31]], htube(25, 32, RD.slice(0, 4)));
    poly([[42, 28], [47, 31], [35, 46], [31, 44]], (x, y) => pick(RD, 0.66 - (x - 31) / 60 - (y - 28) / 70, x, y, 0.5));
    poly([[25, 25], [29, 25], [35, 44], [31, 46]], tube(24, 36, RD.slice(0, 4)));
    poly([[42, 24], [46, 24], [48, 33], [44, 33]], RD[2]);
  });
  path([[29, 28], [42, 27]], RD[4]); path([[42, 32], [35, 41]], RD[4]);
  part(() => { line(46, 32, fx, wy, RD[2], 2); px(47, 34, RD[4]); px(48, 37, RD[4]); });
  // ハンドル
  part(() => { line(43, 23, 43, 19, "#3c3a50", 2); path([[43, 19], [51, 18], [54, 21], [53, 25], [49, 26]], "#44425c", 2); path([[45, 18], [50, 18]], "#a8a8c8"); });
  // サドル
  part(() => { line(26, 24, 25, 19, "#b4bcd4", 2); });
  part(() => { poly([[18, 17], [31, 16], [34, 18], [27, 20], [20, 20]], "#2a2838"); path([[20, 18], [30, 17]], "#8c8cb0"); });
  // ギアとペダル
  part(() => { oval(33, 45, 4, 4, ball(31, 43, 6, 6, ["#545c74", "#848ea8", "#b4bed4", "#e8f0fa"])); oval(33, 45, 1, 1, "#2a2838"); });
  path([[19, 42], [33, 41]], "#848ea8");
  const ca = spin / 2;
  [[0, "#e8f0fa"], [Math.PI, "#848ea8"]].forEach(([o, c]) => {
    const x = Math.round(33 + Math.cos(ca + o) * 7), y = Math.round(45 + Math.sin(ca + o) * 7);
    part(() => { line(33, 45, x, y, c); rect(x - 2, y, 5, 2, "#3c3a50"); rect(x - 2, y, 5, 1, "#8c8cb0"); });
  });
  part(() => { oval(rx, wy, 2, 2, "#e8f0fa"); oval(fx, wy, 2, 2, "#e8f0fa"); px(33, 45, W); });
  // 風の線
  [[6, 14, 0], [7, 26, 8], [33, 9, 16]].forEach(([x, y, ph]) => {
    const k = (t + ph) % 24;
    if (k < 16) line(x + 10 - k * 0.6, y, x + 16 - k * 0.6, y, "#5c94d0");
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
return velodrome_track_bike_16bit;
},
function(){
const irish_flat_cap_tweed_16bit = (() => {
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
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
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
  const a = wave(t, 48) * 0.09;
  const cx = 34, cy = 40, ca = Math.cos(a), sa = Math.sin(a);
  const bob = Math.round(wave(t, 24) * 0.8);
  const R = (p) => rot(p, cx, cy, a).map(q => [q[0], q[1] + bob]);
  const TW = ["#3a2010", "#5c3618", "#845424", "#ac7830", "#d0a050", "#ecc878"];
  const tweed = (shade) => (x, y) => {
    const u = cx + (x - cx) * ca + (y - bob - cy) * sa, v = cy - (x - cx) * sa + (y - bob - cy) * ca;
    const iu = Math.round(u), iv = Math.round(v);
    const col = Math.floor((iu + 80) / 4);
    const z = (((col % 2 ? iv + iu : iv - iu) % 4) + 4) % 4;
    let l = shade(u, v) + (z < 2 ? 0.14 : -0.14);
    if ((iu + 80) % 4 === 0) l -= 0.08;
    if ((iu * 7 + iv * 13) % 31 === 0) l += 0.3;
    return pick(TW, l, x, y, 0.3);
  };
  // 後ろの内側とつば下
  part(() => { poly(R([[14, 42], [58, 40], [60, 47], [52, 51], [34, 50], [20, 48]]), tweed(() => 0.2)); });
  // つば
  part(() => {
    poly(R([[5, 49], [9, 44], [18, 41], [34, 44], [34, 50], [24, 53], [13, 54], [7, 53]]), tweed((u, v) => 0.62 - (v - 44) / 22));
  });
  const e = R([[6, 50], [9, 52], [15, 53], [24, 52], [33, 49]]);
  path(e, TW[0]);
  // 頭の部分
  part(() => {
    poly(R([[10, 43], [12, 35], [18, 27], [28, 21], [40, 19], [50, 21], [58, 27], [62, 36], [61, 44], [54, 47], [42, 46], [28, 45], [18, 43]]),
      tweed((u, v) => 0.82 - (u - 12) / 100 - (v - 20) / 52 - (Math.hypot((u - 36) / 28, (v - 34) / 16) > 0.85 && u > 40 ? 0.12 : 0)));
  });
  // 縫い目と前の折り目
  const seam = (p, c) => path(R(p), c);
  seam([[41, 20], [32, 26], [22, 34], [13, 42]], TW[1]);
  seam([[41, 20], [48, 28], [52, 38], [53, 46]], TW[1]);
  seam([[13, 42], [26, 39], [40, 40], [52, 42], [61, 41]], TW[0]);
  seam([[14, 43], [26, 41], [40, 42], [52, 44], [60, 43]], TW[4]);
  seam([[20, 28], [29, 23], [38, 21]], TW[5]);
  // 包みボタン
  const b = R([[41, 19]])[0];
  part(() => { oval(Math.round(b[0]), Math.round(b[1]) - 1, 3, 2, ball(b[0] - 1, b[1] - 2, 4, 3, TW)); px(b[0] - 1, b[1] - 2, TW[5]); });
  // 飾りの留め金
  const s = R([[17, 40]])[0];
  part(() => { rect(Math.round(s[0]), Math.round(s[1]), 4, 3, "#e8b838"); px(Math.round(s[0]) + 1, Math.round(s[1]), "#fff4a8"); });
  star(54, 14, 4 * pulse(t, 8, 14, 16, 23), "#fff4c0");
  star(14, 22, 3 * pulse(t, 30, 36, 38, 45), "#fff4c0");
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
return irish_flat_cap_tweed_16bit;
},
function(){
const peach_bellini_flute_16bit = (() => {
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
  const PE = ["#d8586c", "#ee7880", "#fc9c90", "#ffbca4", "#ffd8bc", "#ffeedc"];
  const half = (y) => y < 30 ? 11 : 11 - Math.pow((y - 30) / 14, 2) * 9;
  const cx = 31;
  // 脚と台
  part(() => {
    oval(cx, 60, 13, 3, "#c8e8f8"); rect(cx - 8, 59, 6, 1, W); arc(cx, 60, 11, 2, 0.3, 2.6, "#7cb0d4");
    rect(cx - 1, 44, 3, 15, "#c8e8f8"); rect(cx - 1, 44, 1, 15, W); rect(cx + 1, 44, 1, 15, "#7cb0d4");
  }, "#2c4c70");
  // 細長い杯と飲み物
  part(() => {
    for (let y = 7; y <= 44; y++) {
      const h = Math.round(half(y));
      for (let x = cx - h; x <= cx + h; x++) {
        const u = (x - cx) / Math.max(1, h);
        const surf = 15 + Math.round(wave(t, 24, x / 4) * 0.6);
        let c;
        if (y < surf - 1) c = u < -0.75 ? "#eefcff" : u > 0.75 ? "#94c4e0" : "#d0ecf8";
        else if (y <= surf) c = (x + Math.floor(t / 4)) % 3 ? "#fff6ec" : "#ffe0d0";
        else c = pick(PE, 0.9 - Math.abs(u + 0.35) * 0.5 - (y - 15) / 56, x, y, 0.7);
        if (Math.abs(u) > 0.86 && y >= surf) c = u < 0 ? "#ffd8d0" : "#d8687c";
        px(x, y, c);
      }
    }
  }, "#2c4c70");
  rect(cx - 10, 7, 21, 1, W);
  // ガラスの反射
  path([[cx - 8, 10], [cx - 8, 29]], W, 2); path([[cx - 7, 33], [cx - 6, 36]], W); path([[cx + 8, 18], [cx + 8, 27]], "#ffeedc");
  // 一列に昇り続ける泡
  for (let k = 0; k < 6; k++) {
    const p = ((t + k * 8) % 48) / 48;
    const y = Math.round(42 - p * 26);
    const x = cx + Math.round(Math.sin(p * Math.PI * 4) * 1.4);
    if (p < 0.45) { px(x, y, "#ffffff"); px(x, y + 1, "#ffd8bc"); }
    else { rect(x, y, 2, 2, "#ffffff"); px(x + 1, y + 1, "#ffbca4"); }
  }
  [[-5, 0], [4, 17], [-3, 31]].forEach(([dx, ph]) => {
    const k = (t + ph) % 48;
    px(cx + dx, 38 - Math.floor(k * 0.45), "#fff6ec");
  });
  // 縁に挿した白桃
  const s = Math.round((wave(t, 48) + 1) / 2);
  part(() => {
    for (let y = 2; y <= 26; y++) for (let x = 34; x <= 60; x++) {
      const d = Math.hypot(x - 43, y + s - 8), d2 = Math.hypot(x - 45, y + s - 2);
      if (d > 12.4 || d2 < 8.5 || y + s < 8) continue;
      let c = pick(["#f8c0a0", "#ffdcc0", "#fff0dc", "#fffaf0"], 0.95 - (y - 8) / 16, x, y, 0.6);
      if (d > 10.4) c = d > 11.4 ? "#e83c5c" : "#ff7884";
      else if (d2 < 10.2) c = "#f47884";
      px(x, y, c);
    }
  }, "#6c1c38");
  // 脇に添えた桃
  part(() => { oval(50, 53, 9, 8, ball(48, 50, 12, 11, PE)); });
  part(() => { poly([[50, 45], [55, 40], [61, 41], [57, 46]], "#3cac54"); line(51, 45, 57, 43, "#a0e488"); }, "#0c4424");
  arc(54, 53, 7, 8, 2.4, 4.0, "#d8485c"); px(46, 50, W); px(47, 49, W); px(46, 51, "#ffeedc");
  star(49, 25, 3 * pulse(t, 6, 12, 14, 21), W, "#d8586c");
  star(13, 20, 3 * pulse(t, 24, 30, 32, 39), W, "#d8586c");
  star(14, 45, 3 * pulse(t, 36, 41, 43, 48), W, "#d8586c");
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
return peach_bellini_flute_16bit;
},
function(){
const mosaic_gazing_ball_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function cyl(x0, x1, ramp, d) {
    return (x, y) => pick(ramp, Math.max(0, Math.cos(((x - x0) / (x1 - x0) * 2 - 0.6) * 1.15)), x, y, d);
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }

  const STONE = R("4b4458 6d667a 918b9a b8b2b8 dcd6d0");
  const BLUE = R("172a6e 2246a8 2f70d6 55a6f0 a8e2ff");
  const GREEN = R("0e4a46 14705a 23a06a 55cc7a b4f2a0");
  const GOLD = R("6e3c12 a8641a dc9a24 ffcc40 fff0a0");
  const TEAL = R("123c5c 17607c 1e8c9c 3cc0bc a0f4e0");
  const LEAF = R("1c4a2c 2f7038 57a044 93cc52");
  const SPARK = [[24, 16], [43, 21], [30, 32], [46, 33], [20, 28], [36, 11]];
  function art(t) {
    part(() => {
      poly([[20, 58], [48, 58], [50, 63], [18, 63]], cyl(18, 50, STONE));
      rect(21, 56, 27, 3, cyl(21, 48, STONE));
    });
    part(() => {
      poly([[29, 46], [39, 46], [42, 56], [26, 56]], cyl(26, 42, STONE));
      rect(27, 53, 15, 2, cyl(27, 42, STONE));
      line(31, 48, 30, 51, STONE[1]); line(37, 48, 38, 51, STONE[1]);
    });
    part(() => {
      poly([[22, 42], [46, 42], [41, 48], [27, 48]], cyl(22, 46, STONE));
      rect(22, 42, 25, 2, cyl(22, 46, STONE));
    });
    part(() => {
      oval(34, 25, 20, 20, (x, y) => {
        const u = (x - 34) / 20.6, v = (y - 25) / 20.6;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const tile = (xx, yy) => {
          const a = (xx - 34) / 20.6, b = Math.max(-1, Math.min(1, (yy - 25) / 20.6));
          const w = Math.sqrt(Math.max(0.02, 1 - b * b));
          const j = Math.floor((Math.asin(b) + 1.6) * 3.9);
          const i = Math.floor((Math.asin(Math.max(-1, Math.min(1, a / w))) + 1.7) * 3.7 + (j % 2) * 0.5);
          return [i, j];
        };
        const [i, j] = tile(x, y);
        const l = Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z);
        if (tile(x + 1, y)[0] !== i || tile(x, y + 1)[1] !== j) return l > 0.6 ? col("#d8d0c4") : col("#4a3c58");
        const hue = [BLUE, GREEN, BLUE, GOLD, TEAL, GREEN, BLUE][(i * 3 + j * 5 + i * j) % 7];
        let k = Math.floor(l * 4.4 + ((i * 7 + j * 3) % 3) * 0.3);
        SPARK.forEach(([sx, sy], n) => {
          const p = tile(sx, sy);
          if (p[0] === i && p[1] === j && (t - n * 8 + 48) % 48 < 8) k = 4;
        });
        return hue[Math.max(0, Math.min(4, k))];
      });
    });
    oval(26, 16, 3, 2, col("#ffffff")); px(30, 14, col("#ffffff")); px(23, 20, col("#e8f8ff"));
    arc(34, 25, 17, 17, 0.35, 1.25, col("#8fd8ff"));
    SPARK.forEach(([sx, sy], n) => {
      const a = (t - n * 8 + 48) % 48;
      if (a < 8) star(sx, sy, [1, 2, 3, 4, 4, 3, 2, 1][a], col("#fff6b0"));
    });
    for (const [x, y, s] of [[17, 61, 1], [51, 61, -1]]) {
      const sw = Math.round(Math.sin(t * Math.PI / 24 + x));
      part(() => {
        poly([[x, y + 1], [x - 7 * s + sw, y - 6], [x - 2 * s, y - 4]], LEAF[2]);
        poly([[x, y + 1], [x + s + sw, y - 9], [x + 3 * s, y - 3]], LEAF[3]);
        line(x, y + 1, x - 4 * s + sw, y - 4, LEAF[1]);
      });
    }
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return mosaic_gazing_ball_16bit;
},
function(){
const carded_wool_roving_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function tube(p, rad, shade) {
    const seg = [];
    let total = 0, x0 = N, y0 = N, x1 = 0, y1 = 0, big = 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      seg.push([a[0], a[1], dx, dy, len, total]);
      total += len;
    }
    for (let i = 0; i <= 12; i++) big = Math.max(big, rad(i / 12, 1), rad(i / 12, -1));
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0 - big - 1); y <= y1 + big + 1; y++) {
      for (let x = Math.floor(x0 - big - 1); x <= x1 + big + 1; x++) {
        let best = Infinity, u = 0, nx = 0, ny = 0, side = 1;
        for (const s of seg) {
          const h = Math.max(0, Math.min(1, ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4])));
          const ex = x - s[0] - s[2] * h, ey = y - s[1] - s[3] * h, dist = ex * ex + ey * ey;
          if (dist < best) {
            best = dist; u = (s[5] + s[4] * h) / total; nx = ex; ny = ey;
            side = s[2] * ey - s[3] * ex < 0 ? -1 : 1;
          }
        }
        const d = Math.sqrt(best), r = rad(u, side);
        if (d > r) continue;
        const k = 1 / Math.max(1, r), z = Math.sqrt(Math.max(0, 1 - d * d * k * k));
        const lit = 0.12 + 0.88 * Math.max(0, -0.5 * nx * k - 0.6 * ny * k + 0.62 * z);
        px(x, y, shade(lit, u, side * d * k, x, y));
      }
    }
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }

  const HUES = [
    R("8c1430 c82840 ee5058 ff8c80 ffc4b4"),
    R("a84c10 dc7818 f8a428 ffcc58 ffeaa8"),
    R("a87810 d8ac18 f4d434 ffee70 fffcc4"),
    R("1c6c34 2c9c44 58c458 94e47c d0fcb0"),
    R("14548c 1c80c0 3cacdc 7cd4f0 c4f4ff"),
    R("2c2c8c 4444bc 6c68dc 9c98f4 d0ccff"),
    R("58207c 8434a4 b054c8 d888e4 f8c8ff")
  ];
  const PATH = [[13, 50], [18, 55], [27, 57], [39, 55], [50, 50], [55, 42], [49, 35], [37, 34], [24, 35], [14, 30], [13, 21], [19, 14], [30, 11], [42, 13], [51, 16], [55, 13]];
  function art(t) {
    const P = t * Math.PI / 24, puff = Math.sin(P);
    const radius = (u, side) => (7 + 0.7 * puff + 1.1 * Math.abs(Math.sin(u * 43 + side))) * Math.min(1, 0.45 + Math.min(u, 1 - u) * 6);
    const hue = (u, x, y) => HUES[Math.max(0, Math.min(6, Math.floor(u * 7 + (((x * 3 + y * 5) % 7) - 3) * 0.07)))];
    part(() => {
      tube(PATH, radius, (l, u, s, x, y) => {
        const twist = Math.sin(u * 75 + s * 2.6);
        const k = l * 3.4 + twist * 0.9 + (twist > 0.8 ? 0.7 : 0) + 0.3 + ((x + y * 2) % 5 === 0 ? -0.45 : 0);
        return hue(u, x, y)[Math.max(0, Math.min(4, Math.floor(k)))];
      });
    });
    const wisps = [[12, 55, -1, 1], [24, 63, 0, 1], [54, 52, 1, 1], [61, 41, 1, 0], [8, 22, -1, -1], [28, 4, 0, -1], [58, 10, 1, -1], [31, 26, 1, -1], [40, 44, -1, 1], [6, 40, -1, 0]];
    wisps.forEach(([x, y, dx, dy], i) => {
      const w = Math.sin(P + i * 1.7), c = HUES[[0, 1, 2, 4, 5, 5, 6, 4, 2, 0][i]][3];
      part(() => {
        path([[x - dx * 2, y - dy * 2], [x + dx + w * dy, y + dy - w * dx], [x + Math.round(w * 2), y + Math.round(w)]], c);
      }, col("#6a4a70"));
    });
    for (let i = 0; i < 3; i++) {
      const a = (t + i * 16) % 48;
      if (a < 10) star([48, 10, 60][i], [26, 10, 28][i], a < 5 ? 1 + a / 2 : (10 - a) / 2, col("#fff4c0"));
    }
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return carded_wool_roving_16bit;
},
function(){
const gemshorn_animal_flute_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(p, rad, shade) {
    const seg = [];
    let total = 0, x0 = N, y0 = N, x1 = 0, y1 = 0, big = 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      seg.push([a[0], a[1], dx, dy, len, total]);
      total += len;
    }
    for (let i = 0; i <= 12; i++) big = Math.max(big, rad(i / 12, 1), rad(i / 12, -1));
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0 - big - 1); y <= y1 + big + 1; y++) {
      for (let x = Math.floor(x0 - big - 1); x <= x1 + big + 1; x++) {
        let best = Infinity, u = 0, nx = 0, ny = 0, side = 1;
        for (const s of seg) {
          const h = Math.max(0, Math.min(1, ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4])));
          const ex = x - s[0] - s[2] * h, ey = y - s[1] - s[3] * h, dist = ex * ex + ey * ey;
          if (dist < best) {
            best = dist; u = (s[5] + s[4] * h) / total; nx = ex; ny = ey;
            side = s[2] * ey - s[3] * ex < 0 ? -1 : 1;
          }
        }
        const d = Math.sqrt(best), r = rad(u, side);
        if (d > r) continue;
        const k = 1 / Math.max(1, r), z = Math.sqrt(Math.max(0, 1 - d * d * k * k));
        const lit = 0.12 + 0.88 * Math.max(0, -0.5 * nx * k - 0.6 * ny * k + 0.62 * z);
        px(x, y, shade(lit, u, side * d * k, x, y));
      }
    }
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const DARK = R("2a140e 45241a 683a24 8c5832 b07c48");
  const MID = R("5c3418 8a5828 b08042 d0a466 ecca90");
  const IVORY = R("8a6c4c b89a70 d8c094 f0deb8 fff6dc");
  const WOOD = R("5a2c14 8c4c22 b87034 dc9c54 f4c880");
  const BRASS = R("6e4410 a87418 dcac30 ffd858 fff4b0");
  const BODY = [[14, 47], [22, 53], [31, 55], [40, 52], [47, 45], [52, 36], [53, 27]];
  function art(t) {
    const P = t * Math.PI / 24;
    part(() => path([[20, 43], [24 + Math.sin(P), 38], [32 + Math.sin(P), 36], [42, 38], [47, 42]], col("#c83c44")));
    part(() => {
      tube(BODY, (u) => 11.2 - 9.6 * u, (l, u, s, x, y) => {
        const k = u + (((x + y) % 4) - 1.5) * 0.05 + Math.sin(s * 9 + u * 6) * 0.04;
        const ramp = k < 0.42 ? DARK : k < 0.66 ? MID : IVORY;
        return pick(ramp, Math.min(0.99, l + (s > 0.15 && s < 0.4 && ramp === DARK ? 0.12 : 0)), x, y, 0.7);
      });
    });
    part(() => oval(13, 46, 7, 10, ball(13, 46, 9, 12, WOOD)));
    arc(13, 46, 4, 7, 0, 6.3, WOOD[1]); px(12, 45, WOOD[0]); px(13, 46, WOOD[0]);
    part(() => rect(8, 41, 5, 4, K));
    rect(9, 42, 3, 1, col("#7a4a30"));
    part(() => tube([[24, 45], [19, 53], [17, 58]], () => 1.6, (l, u, s, x, y) => pick(BRASS, l, x, y)), K);
    for (const [x, y] of [[29, 51], [36, 49], [42, 45], [46, 39]]) {
      oval(x, y, 1.6, 1.6, col("#180a0c"));
      px(x + 1, y + 2, col("#f4d8a8")); px(x + 2, y + 1, col("#f4d8a8"));
    }
    part(() => { line(52, 26, 54, 24, BRASS[3], 2); });
    for (let i = 0; i < 3; i++) {
      const a = (t + i * 16) % 48, u = a / 48;
      const cx = 51 - 5 * u + Math.sin(u * 6) * 2, cy = 21 - 13 * u, rx = 3 + 8 * u, ry = 1.4 + 2.6 * u;
      part(() => arc(cx, cy, rx, ry, 0, 6.3, u < 0.5 ? col("#fff4a8") : col("#ffe078")), u < 0.75 ? col("#8a6428") : 0);
    }
    const nb = Math.round(Math.sin(P * 2));
    part(() => { oval(12, 20 + nb, 3, 2, col("#ffd858")); line(15, 20 + nb, 15, 10 + nb, col("#ffd858")); line(15, 10 + nb, 20, 13 + nb, col("#ffd858"), 2); });
    star(28, 22, 4 * pulse(t, 6, 12, 16, 24), col("#ffe878"));
    star(60, 46, 3 * pulse(t, 28, 33, 37, 44), col("#ffe878"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return gemshorn_animal_flute_16bit;
},
function(){
const human_elbow_hinge_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * i / n, b = a0 + (a1 - a0) * (i + 1) / n;
      line(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, c, w);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function ball(cx, cy, rx, ry, ramp, d) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.12 + 0.88 * Math.max(0, -0.5 * u - 0.6 * v + 0.62 * z), x, y, d);
    };
  }
  function tube(p, rad, shade) {
    const seg = [];
    let total = 0, x0 = N, y0 = N, x1 = 0, y1 = 0, big = 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      seg.push([a[0], a[1], dx, dy, len, total]);
      total += len;
    }
    for (let i = 0; i <= 12; i++) big = Math.max(big, rad(i / 12, 1), rad(i / 12, -1));
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0 - big - 1); y <= y1 + big + 1; y++) {
      for (let x = Math.floor(x0 - big - 1); x <= x1 + big + 1; x++) {
        let best = Infinity, u = 0, nx = 0, ny = 0, side = 1;
        for (const s of seg) {
          const h = Math.max(0, Math.min(1, ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4])));
          const ex = x - s[0] - s[2] * h, ey = y - s[1] - s[3] * h, dist = ex * ex + ey * ey;
          if (dist < best) {
            best = dist; u = (s[5] + s[4] * h) / total; nx = ex; ny = ey;
            side = s[2] * ey - s[3] * ex < 0 ? -1 : 1;
          }
        }
        const d = Math.sqrt(best), r = rad(u, side);
        if (d > r) continue;
        const k = 1 / Math.max(1, r), z = Math.sqrt(Math.max(0, 1 - d * d * k * k));
        const lit = 0.12 + 0.88 * Math.max(0, -0.5 * nx * k - 0.6 * ny * k + 0.62 * z);
        px(x, y, shade(lit, u, side * d * k, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, d) {
    tube([[x0, y0], [x1, y1]], (u) => r0 + (r1 - r0) * u, (l, u, s, x, y) => pick(ramp, l, x, y, d));
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const BONE = R("8a6448 b89068 dcba8c f2dcb0 fff4d8");
  const BONE2 = R("7c5640 a87e5c ccA87c e8cc9c fbe8c0");
  const CART = R("4a7a9a 74aac4 a4d4e0 d4f4f4");
  function art(t) {
    const P = t * Math.PI / 24;
    const a = (-22 - 33 * Math.sin(P)) * Math.PI / 180;
    const cx = 22, cy = 43, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    const at = (l, s) => [cx + ux * l + vx * s, cy + uy * l + vy * s];
    const flex = Math.max(0, Math.sin(P));
    part(() => {
      const p0 = at(3, -5), p1 = at(17, -7), p2 = at(35, -5);
      tube([p0, p1, p2], (u) => 2.6 + 2.4 * Math.pow(Math.abs(u - 0.5) * 2, 3), (l, u, s, x, y) => pick(BONE2, l, x, y));
      oval(p2[0], p2[1], 4.5, 4.5, ball(p2[0], p2[1], 5.5, 5.5, BONE2));
    });
    part(() => {
      cap(21, 13, 22, 37, 4.6, 4.2, BONE);
      tube([[22, 30], [22, 40]], (u) => 4 + u * 4, (l, u, s, x, y) => pick(BONE, l, x, y));
      oval(19, 10, 7, 7, ball(19, 10, 8.5, 8.5, BONE));
      oval(26, 11, 3.5, 4, ball(26, 11, 5, 5.5, BONE));
      oval(15, 39, 4, 4, ball(15, 39, 5, 5, BONE));
    });
    line(23, 17, 23, 28, BONE[1]); arc(19, 10, 5, 5, -0.4, 1.6, BONE[1]);
    px(15, 8, col("#ffffff")); px(16, 7, col("#ffffff"));
    part(() => oval(23, 43, 8, 6, ball(23, 43, 9, 7, CART)));
    arc(23, 43, 5, 3, 0.2, 2.8, CART[1]); px(19, 40, col("#ffffff"));
    part(() => {
      tube([at(-6, -1), at(-7, 4), at(-2, 7), at(7, 7), at(20, 5), at(34, 3)],
        (u) => u < 0.35 ? 4.4 : 4.4 - (u - 0.35) * 3.6, (l, u, s, x, y) => pick(BONE, l, x, y));
      const e = at(34, 3);
      oval(e[0], e[1], 3, 3, ball(e[0], e[1], 4, 4, BONE));
    });
    const q0 = at(5, 6), q1 = at(28, 4);
    line(q0[0], q0[1], q1[0], q1[1], BONE[3]);
    part(() => { oval(cx, cy, 2, 2, col("#ffb040")); px(cx - 1, cy - 1, col("#fff0b0")); });
    for (let i = 0; i <= 8; i++) {
      const g = (12 - i * 10) * Math.PI / 180;
      const x = cx + Math.cos(g) * 41, y = cy + Math.sin(g) * 41;
      const near = Math.abs(g - a) < 0.14;
      if (y > 4 && x < 63) part(() => rect(Math.round(x), Math.round(y), near ? 2 : 1, near ? 2 : 1, near ? col("#8ff0ff") : col("#5ab4d8")), 0);
    }
    star(9, 52, 4 * pulse(flex * 24, 14, 20, 30, 40), col("#ffe878"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return human_elbow_hinge_16bit;
},
function(){
const hospital_foot_stool_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  let cur = main, ox = 0, oy = 0;
  function col(h) {
    let v = cache[h];
    if (!v) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const K = col("#241628");
  function px(x, y, c) {
    x = Math.round(x) + ox + 2; y = Math.round(y) + oy + 2;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x - ox - 2, y - oy - 2) : c;
    if (v) cur[y * N + x] = v;
  }
  function part(draw, edge = K) {
    cur = temp; temp.fill(0); draw(); cur = main;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
    }
  }
  const R = (s) => s.split(" ").map((h) => col("#" + h));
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
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.5) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }
  function vg(y0, y1, ramp, d = 1) {
    return (x, y) => pick(ramp, 1 - (y - y0) / (y1 - y0 + 1), x, y, d);
  }
  function tube(p, rad, shade) {
    const seg = [];
    let total = 0, x0 = N, y0 = N, x1 = 0, y1 = 0, big = 0;
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      seg.push([a[0], a[1], dx, dy, len, total]);
      total += len;
    }
    for (let i = 0; i <= 12; i++) big = Math.max(big, rad(i / 12, 1), rad(i / 12, -1));
    for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0 - big - 1); y <= y1 + big + 1; y++) {
      for (let x = Math.floor(x0 - big - 1); x <= x1 + big + 1; x++) {
        let best = Infinity, u = 0, nx = 0, ny = 0, side = 1;
        for (const s of seg) {
          const h = Math.max(0, Math.min(1, ((x - s[0]) * s[2] + (y - s[1]) * s[3]) / (s[4] * s[4])));
          const ex = x - s[0] - s[2] * h, ey = y - s[1] - s[3] * h, dist = ex * ex + ey * ey;
          if (dist < best) {
            best = dist; u = (s[5] + s[4] * h) / total; nx = ex; ny = ey;
            side = s[2] * ey - s[3] * ex < 0 ? -1 : 1;
          }
        }
        const d = Math.sqrt(best), r = rad(u, side);
        if (d > r) continue;
        const k = 1 / Math.max(1, r), z = Math.sqrt(Math.max(0, 1 - d * d * k * k));
        const lit = 0.12 + 0.88 * Math.max(0, -0.5 * nx * k - 0.6 * ny * k + 0.62 * z);
        px(x, y, shade(lit, u, side * d * k, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, d) {
    tube([[x0, y0], [x1, y1]], (u) => r0 + (r1 - r0) * u, (l, u, s, x, y) => pick(ramp, l, x, y, d));
  }
  function star(x, y, r, c, edge = K) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, c); px(x, y + i, c); }
      if (r > 2) rect(x - 1, y - 1, 3, 3, c);
      px(x, y, col("#ffffff"));
    }, edge);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  const STEEL = R("3c4664 68748c 98a4b8 ccd6e4 f8fcff");
  const RUBBER = R("15121f 262434 3a3a4c 56586a");
  const GREEN = R("14603c 22925a 44c478 a4f4b8");
  function art(t) {
    const leg = (x0, y0, x1, y1) => {
      part(() => cap(x0, y0, x1, y1, 2.2, 2.2, STEEL, 0.3));
      part(() => { poly([[x1 - 3, y1], [x1 + 3, y1], [x1 + 4, y1 + 4], [x1 - 4, y1 + 4]], RUBBER[1]); line(x1 - 2, y1 + 1, x1 + 1, y1 + 1, RUBBER[3]); });
    };
    const sweep = (t * 2.4) - 20;
    const shine = (ramp) => (x, y) => {
      const d = x + y * 0.8 - 8 - sweep;
      if (d >= 0 && d < 5) return col("#ffffff");
      if (d >= 7 && d < 9) return col("#e8f4ff");
      return ramp(x, y);
    };
    leg(23, 28, 22, 49); leg(57, 28, 58, 49);
    part(() => cap(22, 40, 57, 40, 1.4, 1.4, STEEL));
    part(() => {
      poly([[18, 17], [56, 17], [61, 25], [16, 25]], STEEL[2]);
      poly([[20, 19], [54, 19], [57, 23], [19, 23]], RUBBER[2]);
      for (let x = 22; x < 54; x += 4) { px(x, 20, RUBBER[3]); px(x + 2, 22, RUBBER[0]); }
      rect(16, 25, 46, 4, shine(vg(25, 28, STEEL.slice(1))));
    });
    line(20, 18, 54, 18, shine(() => STEEL[4]));
    leg(14, 45, 11, 58); leg(48, 45, 50, 58);
    part(() => cap(12, 54, 49, 54, 1.4, 1.4, STEEL));
    part(() => cap(13, 52, 22, 45, 1.1, 1.1, STEEL));
    part(() => cap(49, 52, 57, 43, 1.1, 1.1, STEEL));
    part(() => {
      poly([[10, 34], [48, 34], [53, 43], [6, 43]], STEEL[2]);
      poly([[12, 36], [46, 36], [50, 41], [9, 41]], RUBBER[2]);
      for (let x = 14; x < 46; x += 4) { px(x, 37, RUBBER[3]); px(x - 1, 39, RUBBER[3]); px(x + 1, 40, RUBBER[0]); }
      rect(6, 43, 48, 5, shine(vg(43, 47, STEEL.slice(1))));
    });
    line(11, 35, 47, 35, shine(() => STEEL[4]));
    rect(8, 45, 2, 2, STEEL[0]); rect(50, 45, 2, 2, STEEL[0]);
    part(() => { rect(34, 6, 4, 10, GREEN[2]); rect(31, 9, 10, 4, GREEN[2]); rect(35, 7, 1, 4, GREEN[3]); rect(32, 10, 3, 1, GREEN[3]); });
    star(54, 9, 4 * pulse(t, 22, 28, 30, 38), col("#d8f4ff"));
    star(9, 24, 3 * pulse(t, 6, 11, 14, 22), col("#d8f4ff"));
  }

  return function(frame = 0) {
    main.fill(0); cur = main; ox = 0; oy = 0;
    art(((Math.floor(frame) % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return hospital_foot_stool_16bit;
}
]);
